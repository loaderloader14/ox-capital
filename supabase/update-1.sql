-- Ox Capital update 1: lesson categories and covers, site settings (Telegram/Zoom links) and in-person events.
-- Run once in the Supabase SQL editor.

alter table public.lessons add column if not exists category text;
alter table public.lessons add column if not exists thumbnail_url text;

create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  location text,
  starts_at timestamptz not null,
  details text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
alter table public.events enable row level security;

drop policy if exists "members read settings" on public.site_settings;
create policy "members read settings" on public.site_settings
  for select to authenticated using (true);

drop policy if exists "admins insert settings" on public.site_settings;
create policy "admins insert settings" on public.site_settings
  for insert to authenticated with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins update settings" on public.site_settings;
create policy "admins update settings" on public.site_settings
  for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "members read published events" on public.events;
create policy "members read published events" on public.events
  for select to authenticated using (published = true or exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins insert events" on public.events;
create policy "admins insert events" on public.events
  for insert to authenticated with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins update events" on public.events;
create policy "admins update events" on public.events
  for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins delete events" on public.events;
create policy "admins delete events" on public.events
  for delete to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Ox Vault: applications from groups and people who want to join
create table if not exists public.vault_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  group_name text,
  group_size text,
  links text,
  telegram text,
  message text,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  constraint vault_name_len check (char_length(name) between 1 and 120),
  constraint vault_email_len check (char_length(email) between 3 and 200),
  constraint vault_message_len check (message is null or char_length(message) <= 4000)
);

alter table public.vault_applications enable row level security;

drop policy if exists "anyone can apply" on public.vault_applications;
create policy "anyone can apply" on public.vault_applications
  for insert to anon, authenticated with check (status = 'new');

drop policy if exists "admins read applications" on public.vault_applications;
create policy "admins read applications" on public.vault_applications
  for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins update applications" on public.vault_applications;
create policy "admins update applications" on public.vault_applications
  for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins delete applications" on public.vault_applications;
create policy "admins delete applications" on public.vault_applications
  for delete to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- public pages may read the Vault Telegram link and the welcome video link (and nothing else)
drop policy if exists "public reads vault link" on public.site_settings;
create policy "public reads vault link" on public.site_settings
  for select to anon using (key in ('vault_telegram_link', 'welcome_video_url'));
