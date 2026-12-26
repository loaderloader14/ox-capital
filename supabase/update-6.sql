-- Ox Capital update 6: social media growth for Ox Vault partners.
-- Run once in the Supabase SQL editor. Choose "Run without RLS" if asked: RLS is enabled below.

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'tiktok', 'youtube')),
  handle text not null,
  display_name text,
  status text not null default 'pending' check (status in ('pending', 'connected', 'error')),
  status_message text,
  sync_requested boolean not null default false,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, platform, handle)
);

create table if not exists public.social_stats (
  account_id uuid not null references public.social_accounts(id) on delete cascade,
  day date not null,
  followers bigint not null check (followers >= 0),
  source text not null default 'auto' check (source in ('auto', 'manual')),
  primary key (account_id, day)
);

alter table public.social_accounts enable row level security;
alter table public.social_stats enable row level security;

-- social_accounts: an approved partner manages their own accounts; admins can read all
drop policy if exists "partners read own social accounts" on public.social_accounts;
create policy "partners read own social accounts" on public.social_accounts
  for select to authenticated using (user_id = auth.uid() or exists (select 1 from public.admin_users u where u.user_id = auth.uid()));

drop policy if exists "partners add social accounts" on public.social_accounts;
create policy "partners add social accounts" on public.social_accounts
  for insert to authenticated with check (user_id = auth.uid() and public.is_partner() and (select count(*) from public.social_accounts s where s.user_id = auth.uid()) < 6);

drop policy if exists "partners update own social accounts" on public.social_accounts;
create policy "partners update own social accounts" on public.social_accounts
  for update to authenticated using (user_id = auth.uid() and public.is_partner()) with check (user_id = auth.uid());

drop policy if exists "partners delete own social accounts" on public.social_accounts;
create policy "partners delete own social accounts" on public.social_accounts
  for delete to authenticated using (user_id = auth.uid());

-- social_stats: a partner reads their own numbers and can type in manual ones
drop policy if exists "partners read own social stats" on public.social_stats;
create policy "partners read own social stats" on public.social_stats
  for select to authenticated using (exists (select 1 from public.social_accounts a where a.id = account_id and (a.user_id = auth.uid() or exists (select 1 from public.admin_users u where u.user_id = auth.uid()))));

drop policy if exists "partners add manual social stats" on public.social_stats;
create policy "partners add manual social stats" on public.social_stats
  for insert to authenticated with check (source = 'manual' and exists (select 1 from public.social_accounts a where a.id = account_id and a.user_id = auth.uid()));

drop policy if exists "partners edit manual social stats" on public.social_stats;
create policy "partners edit manual social stats" on public.social_stats
  for update to authenticated using (source = 'manual' and exists (select 1 from public.social_accounts a where a.id = account_id and a.user_id = auth.uid()))
  with check (source = 'manual' and exists (select 1 from public.social_accounts a where a.id = account_id and a.user_id = auth.uid()));

drop policy if exists "partners delete manual social stats" on public.social_stats;
create policy "partners delete manual social stats" on public.social_stats
  for delete to authenticated using (source = 'manual' and exists (select 1 from public.social_accounts a where a.id = account_id and a.user_id = auth.uid()));

-- table access: partners can only set the handle fields and ask for a refresh; the tracker (service role) writes numbers and status
revoke all on public.social_accounts from authenticated;
revoke all on public.social_stats from authenticated;
grant select on public.social_accounts to authenticated;
grant insert (user_id, platform, handle) on public.social_accounts to authenticated;
grant update (sync_requested) on public.social_accounts to authenticated;
grant delete on public.social_accounts to authenticated;
grant select, delete on public.social_stats to authenticated;
grant insert (account_id, day, followers, source) on public.social_stats to authenticated;
grant update (followers) on public.social_stats to authenticated;

grant all on public.social_accounts to service_role;
grant all on public.social_stats to service_role;

notify pgrst, 'reload schema';
