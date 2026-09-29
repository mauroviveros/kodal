-- Kodal v2: core schema.
-- Extensions, enums, tables, indexes, triggers and helper functions.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists citext with schema extensions;

------------------------------------------------------------------------------
-- Enums
------------------------------------------------------------------------------
create type public.medal_status as enum ('created', 'manufactured', 'active', 'lost', 'disabled');
create type public.pet_species as enum ('dog', 'cat', 'other');
create type public.pet_gender as enum ('male', 'female', 'unknown');
create type public.contact_relation as enum ('owner', 'father', 'mother', 'guardian', 'veterinarian', 'emergency');
create type public.token_kind as enum ('link', 'code');

------------------------------------------------------------------------------
-- Helper functions
------------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- True when the JWT carries app_metadata.role = 'admin'.
create function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Short, unguessable public identifier printed on the QR (8 chars, no ambiguous letters).
create function public.generate_slug()
returns text
language plpgsql
set search_path = ''
as $$
declare
  alphabet constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  candidate text;
  bytes bytea;
begin
  loop
    candidate := '';
    bytes := extensions.gen_random_bytes(8);
    for i in 0..7 loop
      candidate := candidate || substr(alphabet, (get_byte(bytes, i) % 31) + 1, 1);
    end loop;
    exit when not exists (
      select 1 from public.medals where slug = candidate or alias = candidate
    );
  end loop;
  return candidate;
end;
$$;

------------------------------------------------------------------------------
-- Tables
------------------------------------------------------------------------------
create table public.batches (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9-]{3,20}$'),
  quantity integer not null check (quantity between 1 and 500),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  manufactured_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  species public.pet_species not null default 'other',
  gender public.pet_gender not null default 'unknown',
  breed text check (char_length(breed) <= 80),
  birth_date date,
  avatar_path text,
  notes text check (char_length(notes) <= 1000),
  deceased_at timestamptz,
  user_id uuid references auth.users (id) on delete set null, -- future: account owner
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.medals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default public.generate_slug() check (slug ~ '^[a-z0-9]{6,12}$'),
  alias text unique check (alias ~ '^[a-z0-9-]{3,30}$'),
  code text not null unique,
  batch_id uuid references public.batches (id) on delete set null,
  status public.medal_status not null default 'created',
  pet_id uuid references public.pets (id) on delete set null,
  lost_at timestamptz,
  lost_message text check (char_length(lost_message) <= 500),
  activated_at timestamptz,
  user_id uuid references auth.users (id) on delete set null, -- future: account owner
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 80),
  relation public.contact_relation not null default 'owner',
  phone text check (char_length(phone) <= 30),
  email extensions.citext check (char_length(email::text) <= 254),
  zone text check (char_length(zone) <= 120),
  is_primary boolean not null default false,
  show_phone boolean not null default true,
  show_email boolean not null default false,
  show_zone boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  -- The primary contact's email is the key for edit links.
  constraint contacts_primary_has_email check (not is_primary or email is not null),
  -- Whoever finds the pet needs at least one way to reach the family.
  constraint contacts_visible_channel check (show_phone or show_email),
  constraint contacts_phone_present check (not show_phone or phone is not null),
  constraint contacts_email_present check (not show_email or email is not null)
);

create table public.edit_tokens (
  id uuid primary key default gen_random_uuid(),
  medal_id uuid not null references public.medals (id) on delete cascade,
  kind public.token_kind not null,
  token_hash text not null unique,
  -- Activation: the address typed by the person. Edit: the primary contact's email.
  email extensions.citext not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  attempts smallint not null default 0,
  ip_hash text,
  created_at timestamptz not null default now()
);

create table public.edit_sessions (
  id uuid primary key default gen_random_uuid(),
  medal_id uuid not null references public.medals (id) on delete cascade,
  session_hash text not null unique,
  email extensions.citext not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.scans (
  id bigint generated always as identity primary key,
  medal_id uuid not null references public.medals (id) on delete cascade,
  scanned_at timestamptz not null default now(),
  ip_hash text,
  user_agent text check (char_length(user_agent) <= 512),
  location jsonb -- only when the scanner chose to share it
);

create table public.medal_status_history (
  id bigint generated always as identity primary key,
  medal_id uuid not null references public.medals (id) on delete cascade,
  from_status public.medal_status,
  to_status public.medal_status not null,
  reason text,
  actor text not null default 'system' check (actor in ('admin', 'owner', 'system')),
  created_at timestamptz not null default now()
);

------------------------------------------------------------------------------
-- Indexes
------------------------------------------------------------------------------
create unique index contacts_one_primary_per_pet on public.contacts (pet_id) where is_primary;
create index contacts_pet_id_idx on public.contacts (pet_id);
create index medals_pet_id_idx on public.medals (pet_id);
create index medals_batch_id_idx on public.medals (batch_id);
create index medals_status_idx on public.medals (status);
create index edit_tokens_medal_idx on public.edit_tokens (medal_id, created_at desc);
create index edit_sessions_medal_idx on public.edit_sessions (medal_id);
create index scans_medal_idx on public.scans (medal_id, scanned_at desc);
create index medal_status_history_medal_idx on public.medal_status_history (medal_id, created_at desc);

------------------------------------------------------------------------------
-- Triggers
------------------------------------------------------------------------------
create trigger pets_set_updated_at before update on public.pets
  for each row execute function public.set_updated_at();
create trigger medals_set_updated_at before update on public.medals
  for each row execute function public.set_updated_at();
create trigger contacts_set_updated_at before update on public.contacts
  for each row execute function public.set_updated_at();

-- Keeps the slug immutable and the alias out of the slug namespace.
create function public.medals_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  reserved constant text[] := array[
    'admin', 'api', 'editar', 'edit', 'activar', 'soporte', 'support',
    'legal', 'terminos', 'privacidad', 'login', 'ingresar', 'm', 'og'
  ];
begin
  if tg_op = 'UPDATE' and new.slug is distinct from old.slug then
    raise exception 'medal slug is immutable' using errcode = '23514';
  end if;

  if new.alias is not null and (tg_op = 'INSERT' or new.alias is distinct from old.alias) then
    if new.alias = any (reserved) then
      raise exception 'alias "%" is reserved', new.alias using errcode = '23514';
    end if;
    if exists (select 1 from public.medals where slug = new.alias) then
      raise exception 'alias "%" collides with an existing slug', new.alias using errcode = '23505';
    end if;
  end if;

  return new;
end;
$$;

create trigger medals_guard before insert or update on public.medals
  for each row execute function public.medals_guard();

-- Records every status change. Actor and reason come from transaction-local settings:
--   select set_config('kodal.actor', 'admin', true), set_config('kodal.reason', '...', true);
create function public.log_medal_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor text := coalesce(nullif(current_setting('kodal.actor', true), ''), 'system');
  v_reason text := nullif(current_setting('kodal.reason', true), '');
begin
  if tg_op = 'INSERT' then
    insert into public.medal_status_history (medal_id, from_status, to_status, reason, actor)
    values (new.id, null, new.status, v_reason, v_actor);
  elsif new.status is distinct from old.status then
    insert into public.medal_status_history (medal_id, from_status, to_status, reason, actor)
    values (new.id, old.status, new.status, v_reason, v_actor);
  end if;
  return new;
end;
$$;

create trigger medals_log_status after insert or update of status on public.medals
  for each row execute function public.log_medal_status();
