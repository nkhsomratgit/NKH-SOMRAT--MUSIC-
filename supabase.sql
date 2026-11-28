-- Supabase SQL Editor-এ একবার চালান।
-- আগের Auth user-ই ব্যবহার হবে। নিচের email আপনার admin email-এর সঙ্গে মিলিয়ে নিন.
create table if not exists public.music_gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled',
  caption text not null default '',
  image_url text not null,
  storage_path text not null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.music_gallery enable row level security;

drop policy if exists "Public can view published music photos" on public.music_gallery;
create policy "Public can view published music photos"
on public.music_gallery for select
to anon, authenticated
using (is_published = true or (auth.jwt()->>'email') = 'nkhsomrat9@gmail.com');

drop policy if exists "Admin can insert music photos" on public.music_gallery;
create policy "Admin can insert music photos"
on public.music_gallery for insert
to authenticated
with check ((auth.jwt()->>'email') = 'nkhsomrat9@gmail.com');

drop policy if exists "Admin can update music photos" on public.music_gallery;
create policy "Admin can update music photos"
on public.music_gallery for update
to authenticated
using ((auth.jwt()->>'email') = 'nkhsomrat9@gmail.com')
with check ((auth.jwt()->>'email') = 'nkhsomrat9@gmail.com');

drop policy if exists "Admin can delete music photos" on public.music_gallery;
create policy "Admin can delete music photos"
on public.music_gallery for delete
to authenticated
using ((auth.jwt()->>'email') = 'nkhsomrat9@gmail.com');

-- Storage bucket: music-posts. এটি Public bucket হওয়া দরকার যাতে গ্যালারির ছবি দেখা যায়.
insert into storage.buckets (id, name, public)
values ('music-posts', 'music-posts', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view music gallery files" on storage.objects;
create policy "Public can view music gallery files"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'music-posts');

drop policy if exists "Admin can upload music gallery files" on storage.objects;
create policy "Admin can upload music gallery files"
on storage.objects for insert
to authenticated
with check (bucket_id = 'music-posts' and (auth.jwt()->>'email') = 'nkhsomrat9@gmail.com');

drop policy if exists "Admin can delete music gallery files" on storage.objects;
create policy "Admin can delete music gallery files"
on storage.objects for delete
to authenticated
using (bucket_id = 'music-posts' and (auth.jwt()->>'email') = 'nkhsomrat9@gmail.com');
