-- Ox Capital update 3: Members Vault (approved members only).
-- Run once in the Supabase SQL editor. Choose "Run without RLS" if asked: RLS is enabled below.

create table if not exists public.vault_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'revoked')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create table if not exists public.vault_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null check (category in ('download', 'recording', 'tool', 'bonus')),
  url text,
  thumbnail_url text,
  position integer not null default 1,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.vault_members enable row level security;
alter table public.vault_items enable row level security;

-- true for admins and for approved Vault members
create or replace function public.is_vault_member()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admin_users a where a.user_id = auth.uid())
      or exists (select 1 from public.vault_members m where m.user_id = auth.uid() and m.status = 'approved');
$$;
grant execute on function public.is_vault_member() to authenticated;

-- vault_members: a member can see and create only their own pending request; admins manage everyone
drop policy if exists "read own vault row" on public.vault_members;
create policy "read own vault row" on public.vault_members
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "request vault access" on public.vault_members;
create policy "request vault access" on public.vault_members
  for insert to authenticated with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "admins read vault members" on public.vault_members;
create policy "admins read vault members" on public.vault_members
  for select to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins update vault members" on public.vault_members;
create policy "admins update vault members" on public.vault_members
  for update to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins delete vault members" on public.vault_members;
create policy "admins delete vault members" on public.vault_members
  for delete to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

-- vault_items: only approved members and admins can read; only admins can change
drop policy if exists "vault members read items" on public.vault_items;
create policy "vault members read items" on public.vault_items
  for select to authenticated using ((published = true and public.is_vault_member()) or exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins insert items" on public.vault_items;
create policy "admins insert items" on public.vault_items
  for insert to authenticated with check (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins update items" on public.vault_items;
create policy "admins update items" on public.vault_items
  for update to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins delete items" on public.vault_items;
create policy "admins delete items" on public.vault_items
  for delete to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

-- lessons now live inside the Members Vault: only approved members (and admins) can read published lessons
drop policy if exists "members read published lessons" on public.lessons;
create policy "members read published lessons" on public.lessons
  for select to authenticated using (published = true and public.is_vault_member());

grant select, insert, update, delete on public.vault_members to authenticated;
grant select, insert, update, delete on public.vault_items to authenticated;

notify pgrst, 'reload schema';
