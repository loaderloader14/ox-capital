-- Ox Capital update 2: Contact page messages.
-- Run once in the Supabase SQL editor (choose "Run without RLS" if asked: RLS is enabled below).

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  constraint contact_name_len check (char_length(name) between 1 and 120),
  constraint contact_email_len check (char_length(email) between 3 and 200),
  constraint contact_message_len check (char_length(message) between 1 and 4000)
);

alter table public.contact_messages enable row level security;

drop policy if exists "anyone can send a message" on public.contact_messages;
create policy "anyone can send a message" on public.contact_messages
  for insert to anon, authenticated with check (status = 'new');

drop policy if exists "admins read messages" on public.contact_messages;
create policy "admins read messages" on public.contact_messages
  for select to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins update messages" on public.contact_messages;
create policy "admins update messages" on public.contact_messages
  for update to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins delete messages" on public.contact_messages;
create policy "admins delete messages" on public.contact_messages
  for delete to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

-- public pages may read these links (and nothing else in site_settings)
drop policy if exists "public reads vault link" on public.site_settings;
create policy "public reads vault link" on public.site_settings
  for select to anon using (key in ('vault_telegram_link', 'welcome_video_url', 'contact_telegram_link'));

notify pgrst, 'reload schema';
