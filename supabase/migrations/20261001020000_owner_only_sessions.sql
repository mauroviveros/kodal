-- Kodal v2: on a medal that has a pet, only the primary contact's session can act.
--
-- Edit codes always go to the primary contact, so an honest edit session carries that
-- email. Any other session on a claimed medal (one opened before the activation, as
-- happened before 20261001010000, or any future slip) must not read or change it.

-- Internal: like require_edit_session, but on a medal with a pet the session email
-- must be the primary contact's. No grants: only the functions below call it.
create function public.require_owner_session(p_session_hash text)
returns public.edit_sessions
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.edit_sessions;
  v_pet_id uuid;
  v_owner_email extensions.citext;
begin
  s := public.require_edit_session(p_session_hash);

  select pet_id into v_pet_id from public.medals where id = s.medal_id;
  if v_pet_id is not null then
    select c.email into v_owner_email
    from public.contacts c
    where c.pet_id = v_pet_id and c.is_primary;
    if v_owner_email is distinct from s.email then
      raise exception 'invalid_session' using errcode = 'P0001';
    end if;
  end if;

  return s;
end;
$$;

revoke execute on function public.require_owner_session(text) from public, anon, authenticated;

-- Everything the edit form needs, for a valid session of the owner.
create or replace function public.get_edit_context(p_session_hash text)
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

  -- Same rule as require_owner_session, answered with "no context" instead of an error.
  if m.pet_id is not null and c.email is distinct from s.email then
    return null;
  end if;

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

-- Updates pet and primary contact atomically. Only keys present in the payload change.
-- The contact's email cannot be changed here: it is the key for edit links.
create or replace function public.update_profile(p_session_hash text, p_pet jsonb, p_contact jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.edit_sessions;
  m public.medals;
begin
  s := public.require_owner_session(p_session_hash);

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
create or replace function public.set_lost_mode(p_session_hash text, p_lost boolean, p_message text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.edit_sessions;
  m public.medals;
begin
  s := public.require_owner_session(p_session_hash);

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

-- create or replace keeps the existing privileges; restated so the file stands alone.
revoke execute on function public.get_edit_context(text) from public, anon, authenticated;
revoke execute on function public.update_profile(text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.set_lost_mode(text, boolean, text) from public, anon, authenticated;
grant execute on function public.get_edit_context(text) to service_role;
grant execute on function public.update_profile(text, jsonb, jsonb) to service_role;
grant execute on function public.set_lost_mode(text, boolean, text) to service_role;
