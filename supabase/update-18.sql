-- Client testimonials: anyone can read approved ones, logged-in members can leave one, admins approve.
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(name) between 1 and 60),
  rating int not null default 5 check (rating between 1 and 5),
  body text not null check (char_length(body) between 10 and 800),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;

-- Public page reads this view: only approved reviews, and never the user id.
create or replace view public.testimonials_public as
  select id, name, rating, body, created_at from public.testimonials where approved = true;
grant select on public.testimonials_public to anon, authenticated;

grant select, insert, update, delete on public.testimonials to authenticated;

drop policy if exists "testimonials read own or admin" on public.testimonials;
create policy "testimonials read own or admin" on public.testimonials
  for select to authenticated using (user_id = auth.uid() or exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "testimonials member insert" on public.testimonials;
create policy "testimonials member insert" on public.testimonials
  for insert to authenticated with check (
    user_id = auth.uid() and approved = false
    and (select count(*) from public.testimonials t where t.user_id = auth.uid() and t.approved = false) < 3
  );

drop policy if exists "testimonials member update own" on public.testimonials;
create policy "testimonials member update own" on public.testimonials
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and approved = false);

drop policy if exists "testimonials member delete own" on public.testimonials;
create policy "testimonials member delete own" on public.testimonials
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists "testimonials admin all" on public.testimonials;
create policy "testimonials admin all" on public.testimonials
  for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Allow more than one review per member (safe to run again)
drop index if exists public.testimonials_one_per_user;
