-- pgTAP: privileges, RLS, public profile and the activation / edit circuit.
-- Run with: pnpm dlx supabase test db   (uses the data from supabase/seed.sql)
begin;
select * from no_plan();

------------------------------------------------------------------------------
-- anon: no direct table access, no service functions
------------------------------------------------------------------------------
set local role anon;

select throws_ok('select * from public.medals', '42501', null, 'anon cannot read medals');
select throws_ok('select * from public.contacts', '42501', null, 'anon cannot read contacts');
select throws_ok('select * from public.edit_tokens', '42501', null, 'anon cannot read edit_tokens');
select throws_ok('select * from public.edit_sessions', '42501', null, 'anon cannot read edit_sessions');
select throws_ok($$select public.activate_medal('x', '{}', '{}')$$, '42501', null, 'anon cannot activate');
select throws_ok($$select public.create_batch('KD-ANON', 1)$$, '42501', null, 'anon cannot create batches');

------------------------------------------------------------------------------
-- anon: public profile through the RPC only
------------------------------------------------------------------------------
select is(public.get_public_profile('brownie1') ->> 'state', 'active', 'active medal is public');
select is(public.get_public_profile('brownie1') -> 'contact' ->> 'phone', '+54 9 11 5555-0142', 'visible phone is returned');
select is(public.get_public_profile('brownie1') -> 'contact' ->> 'email', null, 'hidden email is not returned');
select is(public.get_public_profile('mora0001') -> 'contact' ->> 'email', 'lucia.fernandez@example.com', 'visible email is returned');
select is(public.get_public_profile('kiwi0001') ->> 'state', 'lost', 'lost medal reports lost');
select is(public.get_public_profile('kiwi0001') -> 'contact' ->> 'zone', null, 'hidden zone is not returned');
select ok(public.get_public_profile('kiwi0001') ->> 'lost_message' is not null, 'lost message is exposed only in lost mode');
select is(public.get_public_profile('brownie1') ->> 'lost_message', null, 'no lost message when active');
select is(public.get_public_profile('brownie') ->> 'state', 'redirect', 'alias redirects');
select is(public.get_public_profile('brownie') ->> 'slug', 'brownie1', 'alias points to the slug');
select is(public.get_public_profile('nuevo0001') ->> 'state', 'unclaimed', 'manufactured medal is unclaimed');
select is(public.get_public_profile('crea00001') ->> 'state', 'unavailable', 'created medal is unavailable');
select is(public.get_public_profile('apagada01') ->> 'state', 'disabled', 'disabled medal reports disabled');
select is(public.get_public_profile('zzzzzzzz') ->> 'state', 'not_found', 'unknown reference is not found');

reset role;

------------------------------------------------------------------------------
-- authenticated without admin role
------------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","app_metadata":{}}', true);

select is((select count(*)::int from public.medals), 0, 'non-admin sees no medals');
select is((select count(*)::int from public.contacts), 0, 'non-admin sees no contacts');
select throws_ok($$select public.create_batch('KD-USER', 1)$$, '42501', 'forbidden', 'non-admin cannot create batches');

reset role;

------------------------------------------------------------------------------
-- admin
------------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","app_metadata":{"role":"admin"}}', true);

select is((select count(*)::int from public.medals), 6, 'admin sees all medals');
select lives_ok($$select public.create_batch('KD-TEST', 3, 'pgTAP')$$, 'admin creates a batch');
select is((select count(*)::int from public.medals where code like 'KD-TEST-%'), 3, 'batch created its medals');
select is((select count(*)::int from public.medals where code like 'KD-TEST-%' and char_length(slug) = 8), 3, 'medals got 8 char slugs');
select is((select count(*)::int from public.medal_status_history h join public.medals m on m.id = h.medal_id where m.code like 'KD-TEST-%' and h.actor = 'admin'), 3, 'creation is logged as admin');
select throws_ok($$update public.medals set slug = 'changed01' where code = 'KD-2609-0001'$$, '23514', null, 'slug is immutable');
select throws_ok($$update public.medals set alias = 'admin' where code = 'KD-2609-0002'$$, '23514', null, 'reserved alias is rejected');
select throws_ok($$update public.medals set alias = 'brownie1' where code = 'KD-2609-0002'$$, '23505', null, 'alias cannot collide with a slug');

reset role;

------------------------------------------------------------------------------
-- Activation circuit (service role paths, run as postgres here)
------------------------------------------------------------------------------
select is(public.issue_edit_token('crea00001', 'code', 'h-x', 'a@b.co') ->> 'reason', 'unavailable', 'created medal cannot start activation');
select is(public.issue_edit_token('nuevo0001', 'code', 'h-x', 'not-an-email') ->> 'reason', 'invalid_email', 'activation needs a valid email');
select is((public.issue_edit_token('nuevo0001', 'code', 'h-code-1', 'ana@example.com') ->> 'ok')::boolean, true, 'activation code issued');

select is(public.verify_edit_code('nuevo0001', 'wrong', 's-x') ->> 'reason', 'invalid', 'wrong code is rejected');
select public.verify_edit_code('nuevo0001', 'wrong', 's-x');
select public.verify_edit_code('nuevo0001', 'wrong', 's-x');
select public.verify_edit_code('nuevo0001', 'wrong', 's-x');
select public.verify_edit_code('nuevo0001', 'wrong', 's-x');
select is(public.verify_edit_code('nuevo0001', 'h-code-1', 's-x') ->> 'reason', 'locked', 'code locks after 5 attempts');

select is((public.issue_edit_token('nuevo0001', 'code', 'h-code-2', 'ana@example.com') ->> 'ok')::boolean, true, 'a new code can be issued');
select is((public.verify_edit_code('nuevo0001', 'h-code-2', 's-act') ->> 'ok')::boolean, true, 'right code opens a session');
select is(public.verify_edit_code('nuevo0001', 'h-code-2', 's-act2') ->> 'reason', 'invalid', 'a used code cannot be reused');

select is(public.get_edit_context('s-act') ->> 'email', 'ana@example.com', 'session carries the verified email');
select is(public.get_edit_context('nope'), null, 'unknown session has no context');

-- Someone else starts an activation of the same medal before the owner finishes:
-- one code verified (an open session) and one still pending.
select is((public.issue_edit_token('nuevo0001', 'code', 'h-code-i1', 'intruder@example.com') ->> 'ok')::boolean, true, 'a second person can request a code');
select is((public.verify_edit_code('nuevo0001', 'h-code-i1', 's-intruder') ->> 'ok')::boolean, true, 'and open a session');
select is((public.issue_edit_token('nuevo0001', 'code', 'h-code-i2', 'intruder@example.com') ->> 'ok')::boolean, true, 'and hold another pending code');

select is(
  public.activate_medal('s-act', '{"name":"Nuevo","species":"dog","gender":"male"}', '{"full_name":"Ana Test","phone":"+54 9 11 0000-0000","email":"attacker@example.com"}') ->> 'slug',
  'nuevo0001',
  'activation succeeds'
);
select is((select status::text from public.medals where slug = 'nuevo0001'), 'active', 'medal is active after activation');
select is((select c.email::text from public.contacts c join public.medals m on m.pet_id = c.pet_id where m.slug = 'nuevo0001' and c.is_primary), 'ana@example.com', 'contact email is the verified one, not the payload');
select throws_ok($$select public.activate_medal('s-act', '{"name":"Otra"}', '{"full_name":"X"}')$$, 'P0001', 'invalid_session', 'session is revoked after activation');
select is(public.get_edit_context('s-intruder'), null, 'activation revokes every other open session');
select is(public.verify_edit_code('nuevo0001', 'h-code-i2', 's-intruder2') ->> 'ok', 'false', 'activation invalidates pending codes');
select is(public.get_edit_context('s-intruder2'), null, 'a code pending at activation opens no session');
select throws_ok($$select public.activate_medal('s-nope', '{"name":"Otra"}', '{"full_name":"X"}')$$, 'P0001', 'invalid_session', 'unknown session cannot activate');

------------------------------------------------------------------------------
-- Edit circuit
------------------------------------------------------------------------------
select is(public.issue_edit_token('brownie1', 'link', 'h-link-1', 'attacker@example.com') ->> 'email', 'lucia.fernandez@example.com', 'edit link goes to the primary contact, not to the typed email');
select is((public.consume_edit_link('h-link-1', 's-edit') ->> 'ok')::boolean, true, 'link opens a session');
select is((public.consume_edit_link('h-link-1', 's-edit2') ->> 'ok')::boolean, false, 'link is single use');

select lives_ok($$select public.update_profile('s-edit', '{"name":"Brownie II","breed":""}', '{"zone":"Palermo"}')$$, 'profile updates');
select is((select name from public.pets where id = '00000000-0000-4000-8000-0000000000a1'), 'Brownie II', 'pet name changed');
select is((select breed from public.pets where id = '00000000-0000-4000-8000-0000000000a1'), null, 'empty string clears optional fields');
select is((select species::text from public.pets where id = '00000000-0000-4000-8000-0000000000a1'), 'dog', 'absent keys stay untouched');
select throws_ok($$select public.update_profile('s-edit', '{}', '{"show_phone":false,"show_email":false}')$$, '23514', null, 'cannot hide every contact channel');

select lives_ok($$select public.set_lost_mode('s-edit', true, 'Es cariñoso')$$, 'lost mode on');
select is((select status::text from public.medals where slug = 'brownie1'), 'lost', 'medal is lost');
select is(public.get_public_profile('brownie1') ->> 'lost_message', 'Es cariñoso', 'lost message is public');
select lives_ok($$select public.set_lost_mode('s-edit', false)$$, 'lost mode off');
select is((select status::text from public.medals where slug = 'brownie1'), 'active', 'medal is active again');
select is((select count(*)::int from public.medal_status_history h join public.medals m on m.id = h.medal_id where m.slug = 'brownie1' and h.actor = 'owner'), 2, 'owner transitions are logged');

-- Defense in depth: a valid session whose email is not the primary contact's (it cannot
-- be opened through the RPCs any more, so it is inserted directly) gets nothing.
insert into public.edit_sessions (medal_id, session_hash, email, expires_at)
select id, 's-other', 'other@example.com', now() + interval '15 minutes' from public.medals where slug = 'brownie1';
select is(public.get_edit_context('s-other'), null, 'a session of another email sees no context');
select throws_ok($$select public.update_profile('s-other', '{"name":"Hacked"}', '{}')$$, 'P0001', 'invalid_session', 'a session of another email cannot edit');
select throws_ok($$select public.set_lost_mode('s-other', true, 'x')$$, 'P0001', 'invalid_session', 'a session of another email cannot toggle lost mode');
select is(public.get_edit_context('s-edit') ->> 'email', 'lucia.fernandez@example.com', 'the owner session still sees its context');

------------------------------------------------------------------------------
-- Admin reclaim
------------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","app_metadata":{"role":"admin"}}', true);

select lives_ok(
  $$select public.reset_medal((select id from public.medals where slug = 'brownie1'), 'squatted')$$,
  'admin resets a medal'
);

reset role;

select is((select status::text from public.medals where slug = 'brownie1'), 'manufactured', 'reset medal is manufactured again');
select is((select pet_id from public.medals where slug = 'brownie1'), null, 'reset medal has no pet');
select is((select count(*)::int from public.pets where id = '00000000-0000-4000-8000-0000000000a1'), 0, 'orphan pet is removed');
select is(public.get_edit_context('s-edit'), null, 'sessions are revoked by reset');
select is(public.get_public_profile('brownie1') ->> 'state', 'unclaimed', 'reset medal can be claimed again');

select * from finish();
rollback;
