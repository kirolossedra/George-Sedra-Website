begin;

create table if not exists public.gs_homepage_views (
  singleton boolean primary key default true check (singleton),
  views bigint not null default 0 check (views >= 0)
);

alter table public.gs_homepage_views enable row level security;
revoke all on table public.gs_homepage_views from public, anon, authenticated;
grant select, update, insert on table public.gs_homepage_views to service_role;

insert into public.gs_homepage_views (singleton, views)
values (true, 0)
on conflict (singleton) do nothing;

create or replace function public.gs_record_homepage_view()
returns bigint
language sql
security invoker
set search_path = ''
as $$
  update public.gs_homepage_views
     set views = views + 1
   where singleton = true
  returning views;
$$;

revoke all on function public.gs_record_homepage_view() from public, anon, authenticated;
grant execute on function public.gs_record_homepage_view() to service_role;

commit;
