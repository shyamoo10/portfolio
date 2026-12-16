-- =============================================================================
-- Portfolio of Shyam Raj - Supabase schema
-- Run this whole file in Supabase: SQL Editor -> New query -> Run.
-- Safe to run again on an existing database.
--
-- Order for a fresh setup:
--   1. Run this file.
--   2. Create your admin user in Authentication -> Users.
--   3. Add that user's UUID to public.admins (see the end of this file).
--
-- The admin check does NOT use an email address. It checks the user UUID in
-- the private public.admins table. Do not put personal emails in this file.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  site_title text not null default '',
  welcome_message text not null default '',
  name text not null default '',
  role text not null default '',
  intro_text text not null default '',
  about_text text not null default '',
  photo_url text not null default '',
  resume_url text not null default '',
  email text not null default '',
  location text not null default '',
  availability text not null default '',
  colors jsonb not null default
    '{"background":"#1a1b26","text":"#c0caf5","prompt":"#9ece6a","command":"#7aa2f7","heading":"#bb9af7","highlight":"#ff9e64"}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  description text not null default '',
  tech_stack text[] not null default '{}',
  role text not null default '',
  results text[] not null default '{}',
  architecture_url text not null default '',
  github_url text not null default '',
  live_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'Backend'
    check (category in ('Backend', 'Cloud', 'CI/CD', 'Containers', 'Databases', 'Monitoring')),
  name text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  company text not null default '',
  role text not null default '',
  period text not null default '',
  location text not null default '',
  description text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null default '',
  degree text not null default '',
  period text not null default '',
  details text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  issuer text not null default '',
  date text not null default '',
  credential_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'contact' check (kind in ('contact', 'social')),
  label text not null default '',
  value text not null default '',
  href text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Admin check (UUID based, no email)
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. Value limits and safe link rules
-- -----------------------------------------------------------------------------
alter table public.site_settings drop constraint if exists site_settings_lengths_chk;
alter table public.site_settings add constraint site_settings_lengths_chk check (
  char_length(site_title) <= 120
  and char_length(welcome_message) <= 300
  and char_length(name) <= 80
  and char_length(role) <= 100
  and char_length(intro_text) <= 300
  and char_length(about_text) <= 6000
  and char_length(location) <= 120
  and char_length(availability) <= 160
  and char_length(email) <= 254
  and (email = '' or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
  and char_length(photo_url) <= 1000
  and (photo_url = '' or photo_url ~* '^(https?://|/)[^[:space:]]+$')
  and char_length(resume_url) <= 1000
  and (resume_url = '' or resume_url ~* '^https?://[^[:space:]]+$')
);

alter table public.projects drop constraint if exists projects_limits_chk;
alter table public.projects add constraint projects_limits_chk check (
  char_length(title) <= 160
  and char_length(description) <= 4000
  and char_length(role) <= 100
  and coalesce(array_length(tech_stack, 1), 0) <= 30
  and coalesce(array_length(results, 1), 0) <= 40
  and char_length(architecture_url) <= 1000
  and (architecture_url = '' or architecture_url ~* '^(https?://|/)[^[:space:]]+$')
  and char_length(github_url) <= 1000
  and (github_url = '' or github_url ~* '^https?://[^[:space:]]+$')
  and char_length(live_url) <= 1000
  and (live_url = '' or live_url ~* '^https?://[^[:space:]]+$')
);

alter table public.skills drop constraint if exists skills_lengths_chk;
alter table public.skills add constraint skills_lengths_chk check (
  char_length(name) <= 160
);

alter table public.experience drop constraint if exists experience_lengths_chk;
alter table public.experience add constraint experience_lengths_chk check (
  char_length(company) <= 160
  and char_length(role) <= 100
  and char_length(period) <= 100
  and char_length(location) <= 120
  and coalesce(array_length(description, 1), 0) <= 40
);

alter table public.education drop constraint if exists education_lengths_chk;
alter table public.education add constraint education_lengths_chk check (
  char_length(institution) <= 160
  and char_length(degree) <= 160
  and char_length(period) <= 100
  and char_length(details) <= 2000
);

alter table public.certificates drop constraint if exists certificates_limits_chk;
alter table public.certificates add constraint certificates_limits_chk check (
  char_length(name) <= 160
  and char_length(issuer) <= 160
  and char_length(date) <= 100
  and char_length(credential_url) <= 1000
  and (credential_url = '' or credential_url ~* '^https?://[^[:space:]]+$')
);

alter table public.contacts drop constraint if exists contacts_limits_chk;
alter table public.contacts add constraint contacts_limits_chk check (
  char_length(label) <= 80
  and char_length(value) <= 300
  and char_length(href) <= 1000
  and (href = '' or href ~* '^(https?://|mailto:|tel:)[^[:space:]]*$')
);

-- -----------------------------------------------------------------------------
-- 4. Grants and row level security
-- Visitors (anon) can only read the public content tables.
-- Signed-in users can write only when public.is_admin() is true.
-- The admins table is private.
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

revoke all on table public.admins from anon, authenticated;
grant select on table public.admins to authenticated;

revoke all on table public.site_settings, public.projects, public.skills,
  public.experience, public.education, public.certificates, public.contacts
  from anon;
grant select on table public.site_settings, public.projects, public.skills,
  public.experience, public.education, public.certificates, public.contacts
  to anon, authenticated;
grant insert, update, delete on table public.site_settings, public.projects,
  public.skills, public.experience, public.education, public.certificates,
  public.contacts to authenticated;

alter table public.admins enable row level security;
alter table public.site_settings enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.experience enable row level security;
alter table public.education enable row level security;
alter table public.certificates enable row level security;
alter table public.contacts enable row level security;

-- admins: a signed-in user can read only their own row (needed for server checks).
drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- site_settings
drop policy if exists "site_settings public read" on public.site_settings;
create policy "site_settings public read" on public.site_settings
  for select to anon, authenticated using (true);
drop policy if exists "site_settings admin insert" on public.site_settings;
create policy "site_settings admin insert" on public.site_settings
  for insert to authenticated with check (public.is_admin());
drop policy if exists "site_settings admin update" on public.site_settings;
create policy "site_settings admin update" on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "site_settings admin delete" on public.site_settings;
create policy "site_settings admin delete" on public.site_settings
  for delete to authenticated using (public.is_admin());

-- projects
drop policy if exists "projects public read" on public.projects;
create policy "projects public read" on public.projects
  for select to anon, authenticated using (true);
drop policy if exists "projects admin insert" on public.projects;
create policy "projects admin insert" on public.projects
  for insert to authenticated with check (public.is_admin());
drop policy if exists "projects admin update" on public.projects;
create policy "projects admin update" on public.projects
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "projects admin delete" on public.projects;
create policy "projects admin delete" on public.projects
  for delete to authenticated using (public.is_admin());

-- skills
drop policy if exists "skills public read" on public.skills;
create policy "skills public read" on public.skills
  for select to anon, authenticated using (true);
drop policy if exists "skills admin insert" on public.skills;
create policy "skills admin insert" on public.skills
  for insert to authenticated with check (public.is_admin());
drop policy if exists "skills admin update" on public.skills;
create policy "skills admin update" on public.skills
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "skills admin delete" on public.skills;
create policy "skills admin delete" on public.skills
  for delete to authenticated using (public.is_admin());

-- experience
drop policy if exists "experience public read" on public.experience;
create policy "experience public read" on public.experience
  for select to anon, authenticated using (true);
drop policy if exists "experience admin insert" on public.experience;
create policy "experience admin insert" on public.experience
  for insert to authenticated with check (public.is_admin());
drop policy if exists "experience admin update" on public.experience;
create policy "experience admin update" on public.experience
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "experience admin delete" on public.experience;
create policy "experience admin delete" on public.experience
  for delete to authenticated using (public.is_admin());

-- education
drop policy if exists "education public read" on public.education;
create policy "education public read" on public.education
  for select to anon, authenticated using (true);
drop policy if exists "education admin insert" on public.education;
create policy "education admin insert" on public.education
  for insert to authenticated with check (public.is_admin());
drop policy if exists "education admin update" on public.education;
create policy "education admin update" on public.education
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "education admin delete" on public.education;
create policy "education admin delete" on public.education
  for delete to authenticated using (public.is_admin());

-- certificates
drop policy if exists "certificates public read" on public.certificates;
create policy "certificates public read" on public.certificates
  for select to anon, authenticated using (true);
drop policy if exists "certificates admin insert" on public.certificates;
create policy "certificates admin insert" on public.certificates
  for insert to authenticated with check (public.is_admin());
drop policy if exists "certificates admin update" on public.certificates;
create policy "certificates admin update" on public.certificates
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "certificates admin delete" on public.certificates;
create policy "certificates admin delete" on public.certificates
  for delete to authenticated using (public.is_admin());

-- contacts
drop policy if exists "contacts public read" on public.contacts;
create policy "contacts public read" on public.contacts
  for select to anon, authenticated using (true);
drop policy if exists "contacts admin insert" on public.contacts;
create policy "contacts admin insert" on public.contacts
  for insert to authenticated with check (public.is_admin());
drop policy if exists "contacts admin update" on public.contacts;
create policy "contacts admin update" on public.contacts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "contacts admin delete" on public.contacts;
create policy "contacts admin delete" on public.contacts
  for delete to authenticated using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. Storage buckets and file rules
-- Public buckets serve files by direct URL. There is NO public list policy, so
-- visitors cannot list files with the public key. Only admins can read, upload,
-- replace or delete through the storage API.
-- Images: PNG, JPG, WebP, GIF up to 5 MB. Resume: PDF up to 10 MB.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-images', 'portfolio-images', true, 5242880,
    array['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
  ('portfolio-documents', 'portfolio-documents', true, 10485760,
    array['application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio files public read" on storage.objects;
drop policy if exists "portfolio files admin read" on storage.objects;
create policy "portfolio files admin read" on storage.objects
  for select to authenticated
  using (
    bucket_id in ('portfolio-images', 'portfolio-documents')
    and public.is_admin()
  );

drop policy if exists "portfolio files admin upload" on storage.objects;
create policy "portfolio files admin upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('portfolio-images', 'portfolio-documents')
    and public.is_admin()
  );

drop policy if exists "portfolio files admin update" on storage.objects;
create policy "portfolio files admin update" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('portfolio-images', 'portfolio-documents')
    and public.is_admin()
  )
  with check (
    bucket_id in ('portfolio-images', 'portfolio-documents')
    and public.is_admin()
  );

drop policy if exists "portfolio files admin delete" on storage.objects;
create policy "portfolio files admin delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('portfolio-images', 'portfolio-documents')
    and public.is_admin()
  );

-- -----------------------------------------------------------------------------
-- 6. Neutral seed row (no personal details). Safe on an existing database.
-- -----------------------------------------------------------------------------
insert into public.site_settings
  (id, site_title, welcome_message, name, role, intro_text, about_text,
   photo_url, resume_url, email, location, availability)
values
  (1,
   'Shyam Raj | DevOps & Backend Engineer',
   'Welcome to my terminal portfolio. Type a command or click a button to explore.',
   'Shyam Raj',
   'DevOps & Backend Engineer',
   'I build reliable backends and automate how they ship.',
   '',
   '',
   '',
   '',
   '',
   '')
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 7. Give your admin account access
-- Create the user first in Supabase: Authentication -> Users -> Add user.
-- Use a private email and a strong password (12+ characters).
-- Then run ONE of these in the SQL Editor:
--
--   -- A) by user UUID (best):
--   insert into public.admins (user_id)
--   values ('00000000-0000-0000-0000-000000000000')
--   on conflict (user_id) do nothing;
--
--   -- B) by the email you just created (run only in the SQL Editor; do not
--   -- save the email in this file):
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'your-admin-login@example.com'
--   on conflict (user_id) do nothing;
--
-- Check it:  select * from public.admins;
-- Remove access:  delete from public.admins where user_id = '...';
-- -----------------------------------------------------------------------------
