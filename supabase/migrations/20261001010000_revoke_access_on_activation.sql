-- Kodal v2: activating a medal closes every other way in.
--
-- Until now activate_medal revoked only the session that activated. Anyone who had
-- started an activation of the same medal kept a pending code or an open session, and
-- after the activation that session reached the new owner's data (get_edit_context
-- returns the full contact, hidden fields included). Same cleanup as reset_medal.

create or replace function public.activate_medal(p_session_hash text, p_pet jsonb, p_contact jsonb)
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

  -- Every session (this one included) and every pending code of the medal stops working.
  update public.edit_sessions set revoked_at = now() where medal_id = m.id and revoked_at is null;
  update public.edit_tokens set used_at = now() where medal_id = m.id and used_at is null;

  return jsonb_build_object('slug', m.slug, 'pet_id', v_pet_id);
end;
$$;

-- create or replace keeps the existing privileges; restated so the file stands alone.
revoke execute on function public.activate_medal(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.activate_medal(text, jsonb, jsonb) to service_role;
