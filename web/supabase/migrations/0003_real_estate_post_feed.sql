-- Keep all existing posts on the homepage; add a separate real estate feed.
alter table public.gs_posts add column if not exists feed text not null default 'home' check (feed in ('home', 'real-estate'));
create index if not exists gs_posts_feed_created_idx on public.gs_posts (feed, created_at desc, id desc);
