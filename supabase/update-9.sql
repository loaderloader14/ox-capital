-- Ox Capital update 9: TikTok automatic connection.
-- Run once in the Supabase SQL editor. Choose "Run without RLS" if asked.

alter table public.social_tokens add column if not exists refresh_token text;
alter table public.social_tokens add column if not exists refresh_expires_at timestamptz;

-- the tracker publishes the (public) TikTok client key and, optionally, changes the scopes
grant all on public.site_settings to service_role;
insert into public.site_settings (key, value) values ('tiktok_scopes', 'user.info.basic,user.info.stats,video.list')
on conflict (key) do nothing;

notify pgrst, 'reload schema';
