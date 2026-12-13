-- Published, photo-and-text posts. Small compressed JPEGs are stored alongside
-- the text so publishing and removal are each a single atomic database write.
create table if not exists public.gs_posts (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(btrim(body)) between 1 and 10000),
  photo_base64 text not null check (char_length(photo_base64) between 4 and 1200000),
  created_at timestamptz not null default now()
);
create index if not exists gs_posts_created_idx on public.gs_posts (created_at desc, id desc);
alter table public.gs_posts enable row level security;
revoke all on table public.gs_posts from public, anon, authenticated;
grant select, insert, delete on table public.gs_posts to service_role;
