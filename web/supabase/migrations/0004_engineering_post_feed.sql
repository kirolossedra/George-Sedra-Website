-- Add the engineering post feed without changing existing posts.
alter table public.gs_posts
  drop constraint gs_posts_feed_check,
  add constraint gs_posts_feed_check check (feed in ('home', 'real-estate', 'engineering'));
