-- Ox Capital update 5: Ox Vault partner area (approved Ox Vault Package clients).
-- Run once in the Supabase SQL editor. Choose "Run without RLS" if asked: RLS is enabled below.

create table if not exists public.vault_partners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  business_name text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'revoked')),
  manager_name text,
  manager_telegram text,
  website_status text not null default 'not_started' check (website_status in ('not_started', 'in_progress', 'live')),
  website_url text,
  bot_status text not null default 'not_started' check (bot_status in ('not_started', 'in_progress', 'live')),
  bot_url text,
  signals_url text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create table if not exists public.partner_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null check (category in ('guide', 'download', 'signals', 'recording')),
  url text,
  thumbnail_url text,
  position integer not null default 1,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.vault_partners enable row level security;
alter table public.partner_items enable row level security;

-- true for admins and for approved Ox Vault partners
create or replace function public.is_partner()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admin_users a where a.user_id = auth.uid())
      or exists (select 1 from public.vault_partners p where p.user_id = auth.uid() and p.status = 'approved');
$$;
grant execute on function public.is_partner() to authenticated;

drop policy if exists "read own partner row" on public.vault_partners;
create policy "read own partner row" on public.vault_partners
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "request partner access" on public.vault_partners;
create policy "request partner access" on public.vault_partners
  for insert to authenticated with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "admins read partners" on public.vault_partners;
create policy "admins read partners" on public.vault_partners
  for select to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins update partners" on public.vault_partners;
create policy "admins update partners" on public.vault_partners
  for update to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins delete partners" on public.vault_partners;
create policy "admins delete partners" on public.vault_partners
  for delete to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "partners read items" on public.partner_items;
create policy "partners read items" on public.partner_items
  for select to authenticated using ((published = true and public.is_partner()) or exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins insert partner items" on public.partner_items;
create policy "admins insert partner items" on public.partner_items
  for insert to authenticated with check (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins update partner items" on public.partner_items;
create policy "admins update partner items" on public.partner_items
  for update to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "admins delete partner items" on public.partner_items;
create policy "admins delete partner items" on public.partner_items
  for delete to authenticated using (exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

-- a partner can only ever create a pending request with their own name; admins change everything else
revoke all on public.vault_partners from authenticated;
grant select, update, delete on public.vault_partners to authenticated;
grant insert (user_id, email, business_name) on public.vault_partners to authenticated;
grant select, insert, update, delete on public.partner_items to authenticated;

notify pgrst, 'reload schema';
