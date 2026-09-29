-- Kodal v2: RPC functions.
--
-- All functions are SECURITY DEFINER with an empty search_path. Execute is revoked
-- from everyone by default (see rls_and_grants) and granted explicitly below.
-- Tokens, codes and session identifiers are always received already hashed.

------------------------------------------------------------------------------
-- Internal: resolve a valid edit session (locks the row)
------------------------------------------------------------------------------
create function public.require_edit_session(p_session_hash text)
returns public.edit_sessions
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.edit_sessions;
begin
  select * into s
  from public.edit_sessions
  where session_hash = p_session_hash
    and revoked_at is null
    and expires_at > now()
  for update;

  if not found then
    raise exception 'invalid_session' using errcode = 'P0001';
  end if;
  return s;
end;
$$;

------------------------------------------------------------------------------
-- Public profile (anon)
------------------------------------------------------------------------------
-- p_ref is a slug or an alias. Possible states:
--   not_found | redirect (alias -> slug) | unavailable (created) | unclaimed (manufactured)
--   disabled | active | lost
-- Contact fields honor the show_* toggles; hidden ones never leave the database.
create function public.get_public_profile(p_ref text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ref text := lower(btrim(coalesce(p_ref, '')));
  m public.medals;
  p public.pets;
  c public.contacts;
begin
  select * into m from public.medals where slug = v_ref;
  if not found then
    select * into m from public.medals where alias = v_ref;
    if found then
      return jsonb_build_object('state', 'redirect', 'slug', m.slug);
    end if;
    return jsonb_build_object('state', 'not_found');
  end if;

  if m.status = 'created' then
    return jsonb_build_object('state', 'unavailable', 'slug', m.slug);
  elsif m.status = 'manufactured' then
    return jsonb_build_object('state', 'unclaimed', 'slug', m.slug);
  elsif m.status = 'disabled' or m.pet_id is null then
    return jsonb_build_object('state', 'disabled', 'slug', m.slug);
  end if;

  select * into p from public.pets where id = m.pet_id;
  select * into c from public.contacts where pet_id = m.pet_id and is_primary limit 1;

  return jsonb_build_object(
    'state', m.status::text,
    'slug', m.slug,
    'updated_at', greatest(m.updated_at, p.updated_at, m.created_at),
    'lost_message', case when m.status = 'lost' then m.lost_message end,
    'pet', jsonb_build_object(
      'name', p.name,
      'species', p.species,
      'gender', p.gender,
      'breed', p.breed,
      'birth_date', p.birth_date,
      'avatar_path', p.avatar_path,
      'notes', p.notes,
      'deceased', p.deceased_at is not null
    ),
    'contact', case when c.id is null then null else jsonb_strip_nulls(jsonb_build_object(
      'full_name', c.full_name,
      'relation', c.relation,
      'phone', case when c.show_phone then c.phone end,
      'email', case when c.show_email then c.email::text end,
      'zone', case when c.show_zone then c.zone end
    )) end
  );
end;
$$;

grant execute on function public.get_public_profile(text) to anon, authenticated, service_role;

------------------------------------------------------------------------------
-- Scans (service role)
------------------------------------------------------------------------------
create function public.record_scan(
  p_slug text,
  p_ip_hash text default null,
  p_user_agent text default null,
  p_location jsonb default null
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.scans (medal_id, ip_hash, user_agent, location)
  select id, p_ip_hash, left(p_user_agent, 512), p_location
  from public.medals
  where slug = lower(btrim(p_slug)) and status in ('active', 'lost');
$$;

grant execute on function public.record_scan(text, text, text, jsonb) to service_role;

------------------------------------------------------------------------------
-- Edit / activation access (service role)
------------------------------------------------------------------------------
-- Issues a link or code token. Returns {ok, email} so the server knows where to send it.
--   manufactured: activation, email = p_email (typed by the person)
--   active/lost : edit, email = the primary contact's email (p_email is ignored)
-- Previous unused tokens of the same medal and kind are invalidated. At most 5 per hour.
create function public.issue_edit_token(
  p_slug text,
  p_kind public.token_kind,
  p_token_hash text,
  p_email text default null,
  p_ttl interval default null,
  p_ip_hash text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  m public.medals;
  v_email extensions.citext;
  v_ttl interval;
begin
  select * into m from public.medals where slug = lower(btrim(p_slug)) for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'unavailable');
  end if;

  if m.status = 'manufactured' then
    if p_email is null or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
      return jsonb_build_object('ok', false, 'reason', 'invalid_email');
    end if;
    v_email := p_email;
  elsif m.status in ('active', 'lost') then
    select c.email into v_email
    from public.contacts c
    where c.pet_id = m.pet_id and c.is_primary;
    if v_email is null then
      return jsonb_build_object('ok', false, 'reason', 'unavailable');
    end if;
  else
    return jsonb_build_object('ok', false, 'reason', 'unavailable');
  end if;

  if (select count(*) from public.edit_tokens
      where medal_id = m.id and created_at > now() - interval '1 hour') >= 5 then
    return jsonb_build_object('ok', false, 'reason', 'rate_limited');
  end if;

  v_ttl := coalesce(p_ttl, case p_kind when 'link' then interval '15 minutes' else interval '10 minutes' end);

  update public.edit_tokens
  set used_at = now()
  where medal_id = m.id and kind = p_kind and used_at is null;

  insert into public.edit_tokens (medal_id, kind, token_hash, email, expires_at, ip_hash)
  values (m.id, p_kind, p_token_hash, v_email, now() + v_ttl, p_ip_hash);

  return jsonb_build_object('ok', true, 'email', v_email::text);
end;
$$;

-- Consumes a magic link (single use) and opens an edit session.
create function public.consume_edit_link(
  p_token_hash text,
  p_session_hash text,
  p_session_ttl interval default interval '15 minutes'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.edit_tokens;
  v_slug text;
begin
  update public.edit_tokens
  set used_at = now()
  where token_hash = p_token_hash
    and kind = 'link'
    and used_at is null
    and expires_at > now()
  returning * into t;

  if not found then
    return jsonb_build_object('ok', false);
  end if;

  insert into public.edit_sessions (medal_id, session_hash, email, expires_at)
  values (t.medal_id, p_session_hash, t.email, now() + p_session_ttl);

  select slug into v_slug from public.medals where id = t.medal_id;
  return jsonb_build_object('ok', true, 'slug', v_slug);
end;
$$;

-- Verifies a 6-digit code (max 5 attempts) and opens an edit session.
create function public.verify_edit_code(
  p_slug text,
  p_code_hash text,
  p_session_hash text,
  p_session_ttl interval default interval '15 minutes'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  m public.medals;
  t public.edit_tokens;
begin
  select * into m from public.medals where slug = lower(btrim(p_slug));
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  select * into t
  from public.edit_tokens
  where medal_id = m.id and kind = 'code' and used_at is null and expires_at > now()
  order by created_at desc
  limit 1
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  if t.attempts >= 5 then
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;

  if t.token_hash is distinct from p_code_hash then
    update public.edit_tokens set attempts = attempts + 1 where id = t.id;
    return jsonb_build_object('ok', false, 'reason', 'invalid', 'remaining_attempts', 4 - t.attempts);
  end if;

  update public.edit_tokens set used_at = now() where id = t.id;
  insert into public.edit_sessions (medal_id, session_hash, email, expires_at)
  values (m.id, p_session_hash, t.email, now() + p_session_ttl);

  return jsonb_build_object('ok', true, 'slug', m.slug);
end;
$$;

-- Everything the edit form needs, for a valid session.
create function public.get_edit_context(p_session_hash text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.edit_sessions;
  m public.medals;
  p public.pets;
  c public.contacts;
begin
  select * into s
  from public.edit_sessions
  where session_hash = p_session_hash and revoked_at is null and expires_at > now();
  if not found then
    return null;
  end if;

  select * into m from public.medals where id = s.medal_id;
  select * into p from public.pets where id = m.pet_id;
  select * into c from public.contacts where pet_id = m.pet_id and is_primary limit 1;

  return jsonb_build_object(
    'slug', m.slug,
    'status', m.status,
    'lost_message', m.lost_message,
    'session_expires_at', s.expires_at,
    'email', s.email::text,
    'pet', case when p.id is null then null else to_jsonb(p) - 'user_id' end,
    'contact', case when c.id is null then null else to_jsonb(c) end
  );
end;
$$;

------------------------------------------------------------------------------
-- Owner actions (service role, need a valid edit session)
------------------------------------------------------------------------------
-- Activates a manufactured medal: creates pet and primary contact atomically.
-- The contact's email is always the address verified in the session.
create function public.activate_medal(p_session_hash text, p_pet jsonb, p_contact jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.edit_sessions;
  m public.medals;
  v_pet_id uuid;
begin
  s := public.require_edit_session(p_session_hash);

  select * into m from public.medals where id = s.medal_id for update;
  if m.status <> 'manufactured' then
    raise exception 'medal_not_activatable' using errcode = 'P0001';
  end if;

  insert into public.pets (name, species, gender, breed, birth_date, avatar_path, notes)
  values (
    p_pet ->> 'name',
    coalesce((p_pet ->> 'species')::public.pet_species, 'other'),
    coalesce((p_pet ->> 'gender')::public.pet_gender, 'unknown'),
    nullif(btrim(p_pet ->> 'breed'), ''),
    (p_pet ->> 'birth_date')::date,
    nullif(p_pet ->> 'avatar_path', ''),
    nullif(btrim(p_pet ->> 'notes'), '')
  )
  returning id into v_pet_id;

  insert into public.contacts (pet_id, full_name, relation, phone, email, zone, is_primary, show_phone, show_email, show_zone)
  values (
    v_pet_id,
    p_contact ->> 'full_name',
    coalesce((p_contact ->> 'relation')::public.contact_relation, 'owner'),
    nullif(btrim(p_contact ->> 'phone'), ''),
    s.email,
    nullif(btrim(p_contact ->> 'zone'), ''),
    true,
    coalesce((p_contact ->> 'show_phone')::boolean, true),
    coalesce((p_contact ->> 'show_email')::boolean, false),
    coalesce((p_contact ->> 'show_zone')::boolean, true)
  );

  perform set_config('kodal.actor', 'owner', true);
  update public.medals
  set pet_id = v_pet_id, status = 'active', activated_at = now()
  where id = m.id;

  update public.edit_sessions set revoked_at = now() where id = s.id;

  return jsonb_build_object('slug', m.slug, 'pet_id', v_pet_id);
end;
$$;

-- Updates pet and primary contact atomically. Only keys present in the payload change.
-- The contact's email cannot be changed here: it is the key for edit links.
create function public.update_profile(p_session_hash text, p_pet jsonb, p_contact jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.edit_sessions;
  m public.medals;
begin
  s := public.require_edit_session(p_session_hash);

  select * into m from public.medals where id = s.medal_id;
  if m.status not in ('active', 'lost') or m.pet_id is null then
    raise exception 'medal_not_editable' using errcode = 'P0001';
  end if;

  update public.pets set
    name = case when p_pet ? 'name' then p_pet ->> 'name' else name end,
    species = case when p_pet ? 'species' then (p_pet ->> 'species')::public.pet_species else species end,
    gender = case when p_pet ? 'gender' then (p_pet ->> 'gender')::public.pet_gender else gender end,
    breed = case when p_pet ? 'breed' then nullif(btrim(p_pet ->> 'breed'), '') else breed end,
    birth_date = case when p_pet ? 'birth_date' then (p_pet ->> 'birth_date')::date else birth_date end,
    avatar_path = case when p_pet ? 'avatar_path' then nullif(p_pet ->> 'avatar_path', '') else avatar_path end,
    notes = case when p_pet ? 'notes' then nullif(btrim(p_pet ->> 'notes'), '') else notes end
  where id = m.pet_id;

  update public.contacts set
    full_name = case when p_contact ? 'full_name' then p_contact ->> 'full_name' else full_name end,
    relation = case when p_contact ? 'relation' then (p_contact ->> 'relation')::public.contact_relation else relation end,
    phone = case when p_contact ? 'phone' then nullif(btrim(p_contact ->> 'phone'), '') else phone end,
    zone = case when p_contact ? 'zone' then nullif(btrim(p_contact ->> 'zone'), '') else zone end,
    show_phone = case when p_contact ? 'show_phone' then (p_contact ->> 'show_phone')::boolean else show_phone end,
    show_email = case when p_contact ? 'show_email' then (p_contact ->> 'show_email')::boolean else show_email end,
    show_zone = case when p_contact ? 'show_zone' then (p_contact ->> 'show_zone')::boolean else show_zone end
  where pet_id = m.pet_id and is_primary;
end;
$$;

-- Toggles lost mode. The owner can only move active <-> lost.
create function public.set_lost_mode(p_session_hash text, p_lost boolean, p_message text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.edit_sessions;
  m public.medals;
begin
  s := public.require_edit_session(p_session_hash);

  select * into m from public.medals where id = s.medal_id for update;
  perform set_config('kodal.actor', 'owner', true);

  if p_lost and m.status = 'active' then
    update public.medals
    set status = 'lost', lost_at = now(), lost_message = nullif(btrim(p_message), '')
    where id = m.id;
  elsif not p_lost and m.status = 'lost' then
    update public.medals
    set status = 'active', lost_at = null, lost_message = null
    where id = m.id;
  elsif (p_lost and m.status = 'lost') or (not p_lost and m.status = 'active') then
    null; -- already in the requested state
  else
    raise exception 'invalid_transition' using errcode = 'P0001';
  end if;
end;
$$;

------------------------------------------------------------------------------
-- Admin actions (authenticated, is_admin() enforced inside)
------------------------------------------------------------------------------
create function public.create_batch(p_code text, p_quantity integer, p_notes text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_batch_id uuid;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  perform set_config('kodal.actor', 'admin', true);
  perform set_config('kodal.reason', 'batch ' || p_code, true);

  insert into public.batches (code, quantity, notes, created_by)
  values (p_code, p_quantity, p_notes, (select auth.uid()))
  returning id into v_batch_id;

  insert into public.medals (code, batch_id)
  select p_code || '-' || lpad(g::text, 4, '0'), v_batch_id
  from generate_series(1, p_quantity) as g;

  return v_batch_id;
end;
$$;

create function public.admin_set_medal_status(p_medal_id uuid, p_status public.medal_status, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  perform set_config('kodal.actor', 'admin', true);
  perform set_config('kodal.reason', coalesce(p_reason, ''), true);

  update public.medals
  set status = p_status,
      lost_at = case when p_status = 'lost' then coalesce(lost_at, now()) else null end,
      lost_message = case when p_status = 'lost' then lost_message else null end
  where id = p_medal_id;

  if not found then
    raise exception 'medal_not_found' using errcode = 'P0002';
  end if;
end;
$$;

-- Reclaims a medal taken by someone else: unlinks pet and contacts, revokes access
-- and sends it back to manufactured so it can be activated again.
create function public.reset_medal(p_medal_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  m public.medals;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select * into m from public.medals where id = p_medal_id for update;
  if not found then
    raise exception 'medal_not_found' using errcode = 'P0002';
  end if;

  perform set_config('kodal.actor', 'admin', true);
  perform set_config('kodal.reason', coalesce(nullif(p_reason, ''), 'reset by admin'), true);

  update public.medals
  set pet_id = null, status = 'manufactured', activated_at = null, lost_at = null, lost_message = null
  where id = m.id;

  -- The pet (and its contacts, by cascade) goes too unless another medal still uses it.
  delete from public.pets
  where id = m.pet_id
    and not exists (select 1 from public.medals where pet_id = m.pet_id);

  update public.edit_sessions set revoked_at = now() where medal_id = m.id and revoked_at is null;
  update public.edit_tokens set used_at = now() where medal_id = m.id and used_at is null;
end;
$$;

------------------------------------------------------------------------------
-- Grants
------------------------------------------------------------------------------
-- Supabase's own default privileges grant EXECUTE on new functions to anon and
-- authenticated, so revoke explicitly and re-grant only what is needed.
revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.generate_slug() to authenticated;
grant execute on function public.get_public_profile(text) to anon, authenticated;

grant execute on function public.issue_edit_token(text, public.token_kind, text, text, interval, text) to service_role;
grant execute on function public.consume_edit_link(text, text, interval) to service_role;
grant execute on function public.verify_edit_code(text, text, text, interval) to service_role;
grant execute on function public.get_edit_context(text) to service_role;
grant execute on function public.activate_medal(text, jsonb, jsonb) to service_role;
grant execute on function public.update_profile(text, jsonb, jsonb) to service_role;
grant execute on function public.set_lost_mode(text, boolean, text) to service_role;

grant execute on function public.create_batch(text, integer, text) to authenticated;
grant execute on function public.admin_set_medal_status(uuid, public.medal_status, text) to authenticated;
grant execute on function public.reset_medal(uuid, text) to authenticated;
