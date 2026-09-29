-- Development seed. Runs after migrations on `supabase db reset`.
-- All names, phones and emails are fictional.

select set_config('kodal.actor', 'system', true);

insert into public.batches (id, code, quantity, notes, manufactured_at) values
  ('00000000-0000-4000-8000-0000000000b1', 'KD-2609', 6, 'Development batch', now() - interval '20 days');

insert into public.pets (id, name, species, gender, breed, birth_date, notes) values
  ('00000000-0000-4000-8000-0000000000a1', 'Brownie', 'dog', 'male', 'Mestizo', '2022-03-12',
    'Alérgico a la penicilina. Se asusta con los ruidos fuertes: hablale con calma.'),
  ('00000000-0000-4000-8000-0000000000a2', 'Mora', 'cat', 'female', 'Siamés', '2024-05-20',
    'Es muy tímida y se esconde. Ofrecele agua y llamá a su familia.'),
  ('00000000-0000-4000-8000-0000000000a3', 'Kiwi', 'other', 'unknown', 'Cotorra', '2024-01-10',
    'Se posa en el hombro y silba. Guardala en un lugar cálido.');

insert into public.medals (id, slug, alias, code, batch_id, status, pet_id, activated_at, lost_at, lost_message) values
  ('00000000-0000-4000-8000-0000000000c1', 'brownie1', 'brownie', 'KD-2609-0001', '00000000-0000-4000-8000-0000000000b1', 'active', '00000000-0000-4000-8000-0000000000a1', now() - interval '15 days', null, null),
  ('00000000-0000-4000-8000-0000000000c2', 'mora0001', null, 'KD-2609-0002', '00000000-0000-4000-8000-0000000000b1', 'active', '00000000-0000-4000-8000-0000000000a2', now() - interval '10 days', null, null),
  ('00000000-0000-4000-8000-0000000000c3', 'kiwi0001', null, 'KD-2609-0003', '00000000-0000-4000-8000-0000000000b1', 'lost', '00000000-0000-4000-8000-0000000000a3', now() - interval '8 days', now() - interval '3 hours', 'Responde a su nombre. Por favor, llamá a este número.'),
  ('00000000-0000-4000-8000-0000000000c4', 'nuevo0001', null, 'KD-2609-0004', '00000000-0000-4000-8000-0000000000b1', 'manufactured', null, null, null, null),
  ('00000000-0000-4000-8000-0000000000c5', 'crea00001', null, 'KD-2609-0005', '00000000-0000-4000-8000-0000000000b1', 'created', null, null, null, null),
  ('00000000-0000-4000-8000-0000000000c6', 'apagada01', null, 'KD-2609-0006', '00000000-0000-4000-8000-0000000000b1', 'disabled', null, null, null, null);

insert into public.contacts (pet_id, full_name, relation, phone, email, zone, is_primary, show_phone, show_email, show_zone) values
  ('00000000-0000-4000-8000-0000000000a1', 'Lucía Fernández', 'owner', '+54 9 11 5555-0142', 'lucia.fernandez@example.com', 'Villa Crespo, Buenos Aires', true, true, false, true),
  ('00000000-0000-4000-8000-0000000000a2', 'Lucía Fernández', 'owner', '+54 9 11 5555-0142', 'lucia.fernandez@example.com', 'Villa Crespo, Buenos Aires', true, true, true, true),
  ('00000000-0000-4000-8000-0000000000a3', 'Lucía Fernández', 'owner', '+54 9 11 5555-0142', 'lucia.fernandez@example.com', 'Villa Crespo, Buenos Aires', true, true, false, false);

insert into public.scans (medal_id, scanned_at, user_agent, location) values
  ('00000000-0000-4000-8000-0000000000c1', now() - interval '2 days', 'Mozilla/5.0 (iPhone) Safari', '{"zone": "Villa Crespo, CABA"}'),
  ('00000000-0000-4000-8000-0000000000c1', now() - interval '9 days', 'Mozilla/5.0 (Android) Chrome', null),
  ('00000000-0000-4000-8000-0000000000c2', now() - interval '7 days', 'Mozilla/5.0 (Android) Chrome', '{"zone": "Caballito, CABA"}'),
  ('00000000-0000-4000-8000-0000000000c3', now() - interval '1 hour', 'Mozilla/5.0 (iPhone) Safari', '{"zone": "Almagro, CABA"}');
