create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  content text not null,
  image_url text not null,
  image_path text not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.blog_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

grant usage on schema public to anon, authenticated;
grant select on public.blog_posts to anon, authenticated;
grant insert, update on public.blog_posts to authenticated;

alter table public.blog_admins enable row level security;

create or replace function public.is_blog_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.blog_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_blog_admin() from public;
grant execute on function public.is_blog_admin() to anon, authenticated;

alter table public.blog_posts enable row level security;

drop policy if exists "Anyone can read published blog posts" on public.blog_posts;
create policy "Anyone can read published blog posts"
  on public.blog_posts for select
  using (published or public.is_blog_admin());

drop policy if exists "Authenticated users can create blog posts" on public.blog_posts;
create policy "Authenticated users can create blog posts"
  on public.blog_posts for insert
  to authenticated
  with check (public.is_blog_admin());

drop policy if exists "Authenticated users can update blog posts" on public.blog_posts;
create policy "Authenticated users can update blog posts"
  on public.blog_posts for update
  to authenticated
  using (public.is_blog_admin())
  with check (public.is_blog_admin());

insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Anyone can view blog images" on storage.objects;
create policy "Anyone can view blog images"
  on storage.objects for select
  using (bucket_id = 'blog-images');

drop policy if exists "Authenticated users can upload blog images" on storage.objects;
create policy "Authenticated users can upload blog images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'blog-images' and public.is_blog_admin());

drop policy if exists "Authenticated users can update blog images" on storage.objects;
create policy "Authenticated users can update blog images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'blog-images' and public.is_blog_admin())
  with check (bucket_id = 'blog-images' and public.is_blog_admin());

drop policy if exists "Authenticated users can remove blog images" on storage.objects;
create policy "Authenticated users can remove blog images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'blog-images' and public.is_blog_admin());
