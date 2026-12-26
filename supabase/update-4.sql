-- Ox Capital update 4: Account Progression (connect an MT5 account, see growth and a PnL calendar).
-- Run once in the Supabase SQL editor. Choose "Run without RLS" if asked: RLS is enabled below.

create table if not exists public.mt5_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text,
  account_number bigint not null,
  server text not null,
  encrypted_password text not null,
  status text not null default 'pending',
  status_message text,
  currency text,
  balance numeric,
  equity numeric,
  sync_requested boolean not null default true,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, account_number, server)
);

create table if not exists public.mt5_daily (
  connection_id uuid not null references public.mt5_connections(id) on delete cascade,
  day date not null,
  pnl numeric not null default 0,
  deposits numeric not null default 0,
  trades integer not null default 0,
  wins integer not null default 0,
  primary key (connection_id, day)
);

alter table public.mt5_connections enable row level security;
alter table public.mt5_daily enable row level security;

drop policy if exists "own connections read" on public.mt5_connections;
create policy "own connections read" on public.mt5_connections
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "own connections add" on public.mt5_connections;
create policy "own connections add" on public.mt5_connections
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and public.is_vault_member()
    and (select count(*) from public.mt5_connections c where c.user_id = auth.uid()) < 3
  );

drop policy if exists "own connections update" on public.mt5_connections;
create policy "own connections update" on public.mt5_connections
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own connections delete" on public.mt5_connections;
create policy "own connections delete" on public.mt5_connections
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists "own daily read" on public.mt5_daily;
create policy "own daily read" on public.mt5_daily
  for select to authenticated using (exists (select 1 from public.mt5_connections c where c.id = connection_id and c.user_id = auth.uid()));

-- Members can never read the saved password back, and can only change the nickname and ask for a refresh.
revoke all on public.mt5_connections from anon, authenticated;
revoke all on public.mt5_daily from anon, authenticated;
grant select (id, user_id, nickname, account_number, server, status, status_message, currency, balance, equity, sync_requested, last_synced_at, created_at)
  on public.mt5_connections to authenticated;
grant insert (user_id, nickname, account_number, server, encrypted_password) on public.mt5_connections to authenticated;
grant update (nickname, sync_requested) on public.mt5_connections to authenticated;
grant delete on public.mt5_connections to authenticated;
grant select on public.mt5_daily to authenticated;

-- the tracker service on your VPS (service role) writes the results
grant all on public.mt5_connections to service_role;
grant all on public.mt5_daily to service_role;
grant all on public.site_settings to service_role;

notify pgrst, 'reload schema';
