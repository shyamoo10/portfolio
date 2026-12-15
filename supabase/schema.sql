-- =============================================================================
-- Portfolio of Shyam Raj - Supabase schema
-- Run this whole file once in Supabase: SQL Editor -> New query -> Run.
-- Safe to run again: tables use "if not exists" and seed rows use fixed ids.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Admin check
-- Only this email can insert, update or delete content and upload files.
-- Keep in sync with NEXT_PUBLIC_ADMIN_EMAIL (default: rajshyam151@gmail.com).
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'rajshyam151@gmail.com';
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. Tables
-- -----------------------------------------------------------------------------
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
-- 3. Row level security
-- Visitors (anon) can only read. Only the admin email can write.
-- -----------------------------------------------------------------------------
alter table public.site_settings enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.experience enable row level security;
alter table public.education enable row level security;
alter table public.certificates enable row level security;
alter table public.contacts enable row level security;

-- site_settings
drop policy if exists "site_settings public read" on public.site_settings;
create policy "site_settings public read" on public.site_settings
  for select using (true);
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
  for select using (true);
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
  for select using (true);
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
  for select using (true);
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
  for select using (true);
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
  for select using (true);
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
  for select using (true);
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
-- 4. Storage buckets and file limits
-- Public buckets for reading. Only the admin can upload, replace or delete.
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
create policy "portfolio files public read" on storage.objects
  for select using (bucket_id in ('portfolio-images', 'portfolio-documents'));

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
-- 5. Placeholder content. Every item is marked [PLACEHOLDER].
-- Replace it in the admin panel at /admin. Delete this section if you like.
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
   '[PLACEHOLDER] Write your short bio here. Add your background, what you focus on, and the kind of role you want.

[PLACEHOLDER] Add a second paragraph about how you work, or a highlight you want visitors to know.',
   '/placeholders/photo.svg',
   '/placeholders/resume-placeholder.pdf',
   'rajshyam151@gmail.com',
   '[PLACEHOLDER] Your City, Country',
   '[PLACEHOLDER] Open to DevOps & Backend roles')
on conflict (id) do nothing;

insert into public.projects
  (id, title, description, tech_stack, role, results, architecture_url, github_url, live_url, sort_order)
values
  ('11111111-1111-4111-8111-111111111111',
   '[PLACEHOLDER] Project One - Container Platform',
   '[PLACEHOLDER] Describe the problem, what you built, and who uses it. Keep it to two or three short sentences.',
   array['[PLACEHOLDER] Kubernetes', '[PLACEHOLDER] Docker', '[PLACEHOLDER] Terraform', '[PLACEHOLDER] AWS'],
   '[PLACEHOLDER] Your role (for example: Platform Engineer)',
   array['[PLACEHOLDER] Result one with a number (for example: cut deploy time by 40%)', '[PLACEHOLDER] Result two (for example: reduced cloud cost by 20%)'],
   '/placeholders/architecture-1.svg',
   'https://github.com/shyamoo10',
   '',
   1),
  ('22222222-2222-4222-8222-222222222222',
   '[PLACEHOLDER] Project Two - CI/CD Pipeline',
   '[PLACEHOLDER] Describe the problem, what you built, and who uses it. Keep it to two or three short sentences.',
   array['[PLACEHOLDER] GitHub Actions', '[PLACEHOLDER] Docker', '[PLACEHOLDER] PostgreSQL'],
   '[PLACEHOLDER] Your role (for example: DevOps Engineer)',
   array['[PLACEHOLDER] Result one with a number', '[PLACEHOLDER] Result two'],
   '/placeholders/architecture-2.svg',
   'https://github.com/shyamoo10',
   '',
   2),
  ('33333333-3333-4333-8333-333333333333',
   '[PLACEHOLDER] Project Three - Backend Service',
   '[PLACEHOLDER] Describe the problem, what you built, and who uses it. Keep it to two or three short sentences.',
   array['[PLACEHOLDER] Go', '[PLACEHOLDER] PostgreSQL', '[PLACEHOLDER] Redis', '[PLACEHOLDER] Prometheus'],
   '[PLACEHOLDER] Your role (for example: Backend Engineer)',
   array['[PLACEHOLDER] Result one with a number', '[PLACEHOLDER] Result two'],
   '/placeholders/architecture-3.svg',
   'https://github.com/shyamoo10',
   '',
   3)
on conflict (id) do nothing;

insert into public.skills (id, category, name, sort_order) values
  ('10000000-0000-4000-8000-000000000001', 'Backend', '[PLACEHOLDER] Python', 1),
  ('10000000-0000-4000-8000-000000000002', 'Backend', '[PLACEHOLDER] Go', 2),
  ('10000000-0000-4000-8000-000000000003', 'Backend', '[PLACEHOLDER] REST APIs', 3),
  ('10000000-0000-4000-8000-000000000004', 'Cloud', '[PLACEHOLDER] AWS', 1),
  ('10000000-0000-4000-8000-000000000005', 'Cloud', '[PLACEHOLDER] Terraform', 2),
  ('10000000-0000-4000-8000-000000000006', 'Cloud', '[PLACEHOLDER] Linux', 3),
  ('10000000-0000-4000-8000-000000000007', 'CI/CD', '[PLACEHOLDER] GitHub Actions', 1),
  ('10000000-0000-4000-8000-000000000008', 'CI/CD', '[PLACEHOLDER] Jenkins', 2),
  ('10000000-0000-4000-8000-000000000009', 'CI/CD', '[PLACEHOLDER] GitLab CI', 3),
  ('10000000-0000-4000-8000-000000000010', 'Containers', '[PLACEHOLDER] Docker', 1),
  ('10000000-0000-4000-8000-000000000011', 'Containers', '[PLACEHOLDER] Kubernetes', 2),
  ('10000000-0000-4000-8000-000000000012', 'Containers', '[PLACEHOLDER] Helm', 3),
  ('10000000-0000-4000-8000-000000000013', 'Databases', '[PLACEHOLDER] PostgreSQL', 1),
  ('10000000-0000-4000-8000-000000000014', 'Databases', '[PLACEHOLDER] Redis', 2),
  ('10000000-0000-4000-8000-000000000015', 'Databases', '[PLACEHOLDER] MongoDB', 3),
  ('10000000-0000-4000-8000-000000000016', 'Monitoring', '[PLACEHOLDER] Prometheus', 1),
  ('10000000-0000-4000-8000-000000000017', 'Monitoring', '[PLACEHOLDER] Grafana', 2),
  ('10000000-0000-4000-8000-000000000018', 'Monitoring', '[PLACEHOLDER] ELK Stack', 3)
on conflict (id) do nothing;

insert into public.experience (id, company, role, period, location, description, sort_order) values
  ('20000000-0000-4000-8000-000000000001',
   '[PLACEHOLDER] Company Name',
   '[PLACEHOLDER] Job Title',
   '[PLACEHOLDER] Month Year - Present',
   '[PLACEHOLDER] City, Country',
   array['[PLACEHOLDER] Describe one responsibility or achievement.', '[PLACEHOLDER] Describe another responsibility or achievement.'],
   1)
on conflict (id) do nothing;

insert into public.education (id, institution, degree, period, details, sort_order) values
  ('30000000-0000-4000-8000-000000000001',
   '[PLACEHOLDER] University or College Name',
   '[PLACEHOLDER] Degree (for example: B.Tech in Computer Science)',
   '[PLACEHOLDER] Year - Year',
   '[PLACEHOLDER] Add coursework, projects or your grade if you want.',
   1)
on conflict (id) do nothing;

insert into public.certificates (id, name, issuer, date, credential_url, sort_order) values
  ('40000000-0000-4000-8000-000000000001',
   '[PLACEHOLDER] Certificate Name',
   '[PLACEHOLDER] Issuing Organization',
   '[PLACEHOLDER] Year',
   '',
   1)
on conflict (id) do nothing;

insert into public.contacts (id, kind, label, value, href, sort_order) values
  ('50000000-0000-4000-8000-000000000001', 'contact', 'Email', 'rajshyam151@gmail.com', 'mailto:rajshyam151@gmail.com', 1),
  ('50000000-0000-4000-8000-000000000002', 'contact', 'Location', '[PLACEHOLDER] Your City, Country', '', 2),
  ('50000000-0000-4000-8000-000000000003', 'social', 'GitHub', 'github.com/shyamoo10', 'https://github.com/shyamoo10', 1),
  ('50000000-0000-4000-8000-000000000004', 'social', 'LinkedIn', '[PLACEHOLDER] linkedin.com/in/your-handle', '', 2)
on conflict (id) do nothing;
