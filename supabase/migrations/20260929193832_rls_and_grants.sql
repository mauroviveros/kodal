-- Kodal v2: privileges and row level security.
--
-- Model: nobody reaches the tables through the Data API except admins.
--   * anon / authenticated: no direct table access, except admins (RLS policies below).
--   * Public profile: read through public.get_public_profile() (SECURITY DEFINER).
--   * Owner edits (magic link): server-side with the service role, through RPC functions.
--
-- Future (accounts): add policies "user_id = (select auth.uid())" on pets, medals and contacts.

------------------------------------------------------------------------------
-- Stop new objects from being exposed to the Data API by default
------------------------------------------------------------------------------
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

------------------------------------------------------------------------------
-- Admin access
------------------------------------------------------------------------------
grant select, insert, update, delete on
  public.batches,
  public.pets,
  public.medals,
  public.contacts,
  public.scans,
  public.medal_status_history
to authenticated;

-- Needed to evaluate policies and column defaults for admin sessions.
grant execute on function public.is_admin() to authenticated;
grant execute on function public.generate_slug() to authenticated;

alter table public.batches enable row level security;
alter table public.pets enable row level security;
alter table public.medals enable row level security;
alter table public.contacts enable row level security;
alter table public.scans enable row level security;
alter table public.medal_status_history enable row level security;
alter table public.edit_tokens enable row level security;
alter table public.edit_sessions enable row level security;

create policy admin_all on public.batches
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_all on public.pets
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_all on public.medals
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_all on public.contacts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_all on public.scans
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_all on public.medal_status_history
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- edit_tokens and edit_sessions: no policies on purpose. Only the service role
-- (which bypasses RLS) and the SECURITY DEFINER functions can touch them.
