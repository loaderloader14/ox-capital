-- Ox Capital: run this once in the Supabase SQL editor.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  content text,
  video_url text,
  position integer not null default 1,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.lessons enable row level security;

drop policy if exists "admins can see their own row" on public.admin_users;
create policy "admins can see their own row" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "members read published lessons" on public.lessons;
create policy "members read published lessons" on public.lessons
  for select to authenticated using (published = true);

drop policy if exists "admins read all lessons" on public.lessons;
create policy "admins read all lessons" on public.lessons
  for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins insert lessons" on public.lessons;
create policy "admins insert lessons" on public.lessons
  for insert to authenticated with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins update lessons" on public.lessons;
create policy "admins update lessons" on public.lessons
  for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins delete lessons" on public.lessons;
create policy "admins delete lessons" on public.lessons
  for delete to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
