-- Ox Capital update 7: video stats, total views and best-time analytics for the Social growth page.
-- Run once in the Supabase SQL editor. Choose "Run without RLS" if asked.

alter table public.social_stats add column if not exists views bigint;
alter table public.social_accounts add column if not exists total_views bigint;
alter table public.social_accounts add column if not exists video_count integer;

create table if not exists public.social_videos (
  account_id uuid not null references public.social_accounts(id) on delete cascade,
  video_id text not null,
  title text,
  thumbnail_url text,
  published_at timestamptz not null,
  views bigint not null default 0,
  likes bigint not null default 0,
  comments bigint not null default 0,
  updated_at timestamptz not null default now(),
  primary key (account_id, video_id)
);

alter table public.social_videos enable row level security;

drop policy if exists "partners read own social videos" on public.social_videos;
create policy "partners read own social videos" on public.social_videos
  for select to authenticated using (exists (select 1 from public.social_accounts a where a.id = account_id and (a.user_id = auth.uid() or exists (select 1 from public.admin_users u where u.user_id = auth.uid()))));

revoke all on public.social_videos from authenticated;
grant select on public.social_videos to authenticated;
grant all on public.social_videos to service_role;

notify pgrst, 'reload schema';
