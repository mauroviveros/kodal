-- Kodal v2: pet avatars bucket.
-- Public read (anyone can load the image by URL). No storage.objects policies on
-- purpose: the client cannot write; the server uploads with the service role.
-- Path convention: {pet_id}/{uuid}.webp

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pet-avatars',
  'pet-avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
