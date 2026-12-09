-- =============================================================================
-- Public counters for the website: waitlist signups (live) and Version 1
-- downloads (typed in by hand).
--
-- * public.site_stats holds numbers the team sets by hand. Edit the
--   'app_downloads' row in the Supabase Table Editor (or with the UPDATE below);
--   updated_at is set automatically. No API role can read or write the table.
-- * public.site_counts() returns only two numbers, never any waitlist rows:
--     {"waitlist": <rows in public.waitlist>, "downloads": <app_downloads>}
--   It is the only thing the website's publishable key may call here.
--
--   update public.site_stats set value = 20 where key = 'app_downloads';
-- Idempotent.
-- =============================================================================

create table if not exists public.site_stats (
  key        text        primary key check (key in ('app_downloads')),
  value      integer     not null check (value >= 0),
  updated_at timestamptz not null default now()
);

alter table public.site_stats enable row level security;
revoke all on table public.site_stats from public, anon, authenticated, service_role;

insert into public.site_stats (key, value) values ('app_downloads', 14)
on conflict (key) do nothing;

create or replace function private.site_stats_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists site_stats_touch on public.site_stats;
create trigger site_stats_touch
before update on public.site_stats
for each row execute function private.site_stats_touch();

create or replace function public.site_counts()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'waitlist',  (select count(*) from public.waitlist),
    'downloads', (select value from public.site_stats where key = 'app_downloads')
  );
$$;

comment on function public.site_counts() is
  'Public website counters: total waitlist signups and the hand-entered app download count. Returns numbers only.';

revoke all on function public.site_counts() from public;
grant execute on function public.site_counts() to anon, authenticated;
