-- Ox Capital update 8: automatic Instagram (Meta) connection for Ox Vault partners.
-- Run once in the Supabase SQL editor. Choose "Run without RLS" if asked: RLS is enabled below.

-- public Meta app details (not secret: the app secret never goes on the website)
insert into public.site_settings (key, value) values
  ('meta_app_id', '2171126080192999'),
  ('meta_config_id', '1497077108796620')
on conflict (key) do update set value = excluded.value;

alter table public.social_accounts add column if not exists auto_connected boolean not null default false;
alter table public.social_stats add column if not exists gained bigint;
alter table public.social_stats add column if not exists lost bigint;
alter table public.social_videos add column if not exists permalink text;

-- inbox: the website drops the one-time login code here, the VPS tracker exchanges it for a token
create table if not exists public.social_oauth_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null default 'instagram',
  code text not null,
  redirect_uri text not null,
  status text not null default 'new' check (status in ('new', 'done', 'error')),
  message text,
  created_at timestamptz not null default now()
);
alter table public.social_oauth_codes enable row level security;

drop policy if exists "partners read own oauth codes" on public.social_oauth_codes;
create policy "partners read own oauth codes" on public.social_oauth_codes
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "partners add oauth codes" on public.social_oauth_codes;
create policy "partners add oauth codes" on public.social_oauth_codes
  for insert to authenticated with check (user_id = auth.uid() and public.is_partner());

revoke all on public.social_oauth_codes from authenticated;
revoke all on public.social_oauth_codes from anon;
grant select on public.social_oauth_codes to authenticated;
grant insert (user_id, platform, code, redirect_uri) on public.social_oauth_codes to authenticated;
grant all on public.social_oauth_codes to service_role;

-- access tokens: only the VPS tracker (service role) can ever read these. No policies on purpose.
create table if not exists public.social_tokens (
  account_id uuid primary key references public.social_accounts(id) on delete cascade,
  platform text not null,
  external_id text not null,
  access_token text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.social_tokens enable row level security;
revoke all on public.social_tokens from authenticated;
revoke all on public.social_tokens from anon;
grant all on public.social_tokens to service_role;

grant all on public.social_accounts to service_role;
notify pgrst, 'reload schema';
