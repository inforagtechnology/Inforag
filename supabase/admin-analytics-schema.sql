-- ============================================================================
-- Inforag Technology: Admin Panel, First-Party Analytics, CMS & SEO Schema
-- Run this in Supabase Dashboard -> SQL Editor (safe to run multiple times).
-- Preserves existing public.blog_posts, public.blog_admins, and blog-images.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Roles & Team Profiles (Super Admin + Editor)
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'editor' check (role in ('super_admin', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_profiles enable row level security;
grant select, insert, update, delete on public.admin_profiles to authenticated;
grant all on public.admin_profiles to service_role;
grant all on public.blog_admins to service_role;

-- Helper: true if caller is in admin_profiles OR legacy blog_admins
create or replace function public.is_admin_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_profiles where user_id = (select auth.uid())
  ) or exists (
    select 1 from public.blog_admins where user_id = (select auth.uid())
  );
$$;

-- Helper: true if caller is super_admin OR first legacy blog_admin
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles
    where user_id = (select auth.uid()) and role = 'super_admin'
  ) or (
    not exists (select 1 from public.admin_profiles where role = 'super_admin')
    and exists (select 1 from public.blog_admins where user_id = (select auth.uid()))
  );
$$;

-- Keep legacy is_blog_admin() aligned with admin_profiles
create or replace function public.is_blog_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin_member();
$$;

grant execute on function public.is_admin_member() to anon, authenticated;
grant execute on function public.is_super_admin() to anon, authenticated;
grant execute on function public.is_blog_admin() to anon, authenticated;

-- Seed existing blog_admins into admin_profiles as super_admin (idempotent)
insert into public.admin_profiles (user_id, email, full_name, role)
select u.id, coalesce(u.email, ''), coalesce(u.raw_user_meta_data->>'full_name', ''), 'super_admin'
from public.blog_admins ba
join auth.users u on u.id = ba.user_id
on conflict (user_id) do nothing;

drop policy if exists "Admin members can read admin profiles" on public.admin_profiles;
create policy "Admin members can read admin profiles"
  on public.admin_profiles for select
  to authenticated
  using (public.is_admin_member());

drop policy if exists "Super admins can manage admin profiles" on public.admin_profiles;
create policy "Super admins can manage admin profiles"
  on public.admin_profiles for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 2. Extend blog_posts for full Document CMS & SEO
alter table public.blog_posts add column if not exists status text not null default 'published';
alter table public.blog_posts add column if not exists scheduled_at timestamptz;
alter table public.blog_posts add column if not exists published_at timestamptz;
alter table public.blog_posts add column if not exists updated_at timestamptz not null default now();
alter table public.blog_posts add column if not exists category text not null default 'ai-automation';
alter table public.blog_posts add column if not exists author text not null default 'Inforag Editorial Team';
alter table public.blog_posts add column if not exists featured boolean not null default false;
alter table public.blog_posts add column if not exists cover_alt text not null default '';
alter table public.blog_posts add column if not exists keywords jsonb not null default '[]'::jsonb;
alter table public.blog_posts add column if not exists faqs jsonb not null default '[]'::jsonb;
alter table public.blog_posts add column if not exists schema_json jsonb not null default '{}'::jsonb;
alter table public.blog_posts add column if not exists cta jsonb not null default '{}'::jsonb;
alter table public.blog_posts add column if not exists meta_title text not null default '';
alter table public.blog_posts add column if not exists meta_description text not null default '';
alter table public.blog_posts add column if not exists canonical_url text not null default '';
alter table public.blog_posts add column if not exists reading_time_override text not null default '';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'blog_posts_status_check'
  ) then
    alter table public.blog_posts
      add constraint blog_posts_status_check
      check (status in ('draft', 'published', 'scheduled'));
  end if;
end $$;

update public.blog_posts
set status = case when published then 'published' else 'draft' end,
    published_at = coalesce(published_at, case when published then created_at else null end)
where published_at is null and published = true;

grant select, insert, update, delete on public.blog_posts to authenticated;
grant select on public.blog_posts to anon;

drop policy if exists "Anyone can read published blog posts" on public.blog_posts;
create policy "Anyone can read published blog posts"
  on public.blog_posts for select
  using ((published = true and status = 'published') or public.is_admin_member());

drop policy if exists "Authenticated users can delete blog posts" on public.blog_posts;
create policy "Authenticated users can delete blog posts"
  on public.blog_posts for delete
  to authenticated
  using (public.is_admin_member());

-- 3. Site Settings (singleton 'global')
create table if not exists public.site_settings (
  id text primary key default 'global',
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings for all
  to authenticated
  using (public.is_admin_member())
  with check (public.is_admin_member());

insert into public.site_settings (id, settings)
values (
  'global',
  jsonb_build_object(
    'whatsappUrl', 'https://wa.me/919165234695',
    'adminAlertEmail', 'info@inforag.com',
    'autoReplyEnabled', false,
    'adminAlertEnabled', false,
    'webhookUrl', '',
    'pageVisibility', '{}'::jsonb,
    'chatbotFaqs', '[]'::jsonb,
    'robotsTxt', ''
  )
)
on conflict (id) do nothing;

-- 4. Site Pages & Custom Dynamic Pages (/p/:slug)
create table if not exists public.site_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  is_custom boolean not null default false,
  is_visible boolean not null default true,
  content jsonb not null default '{}'::jsonb,
  meta_title text not null default '',
  meta_description text not null default '',
  canonical_url text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_pages enable row level security;
grant select on public.site_pages to anon, authenticated;
grant insert, update, delete on public.site_pages to authenticated;

drop policy if exists "Public can read visible site pages" on public.site_pages;
create policy "Public can read visible site pages"
  on public.site_pages for select
  using (is_visible or public.is_admin_member());

drop policy if exists "Admins can manage site pages" on public.site_pages;
create policy "Admins can manage site pages"
  on public.site_pages for all
  to authenticated
  using (public.is_admin_member())
  with check (public.is_admin_member());

-- 5. Leads & Forms CRM
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  service text not null default '',
  budget text not null default '',
  message text not null default '',
  source_page text not null default '/contact',
  form_type text not null default 'contact',
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'closed')),
  internal_notes text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.leads enable row level security;
grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;

drop policy if exists "Anyone can submit a lead" on public.leads;
create policy "Anyone can submit a lead"
  on public.leads for insert
  to anon, authenticated
  with check (length(trim(name)) > 0 and length(trim(email)) > 3);

drop policy if exists "Admins can manage leads" on public.leads;
create policy "Admins can manage leads"
  on public.leads for select
  to authenticated
  using (public.is_admin_member());

drop policy if exists "Admins can update leads" on public.leads;
create policy "Admins can update leads"
  on public.leads for update
  to authenticated
  using (public.is_admin_member())
  with check (public.is_admin_member());

drop policy if exists "Admins can delete leads" on public.leads;
create policy "Admins can delete leads"
  on public.leads for delete
  to authenticated
  using (public.is_admin_member());

-- 6. First-Party Analytics Events
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  visitor_id text not null,
  path text not null,
  page_title text not null default '',
  referrer text not null default '',
  utm_source text not null default '',
  utm_medium text not null default '',
  utm_campaign text not null default '',
  utm_term text not null default '',
  utm_content text not null default '',
  gclid text not null default '',
  fbclid text not null default '',
  duration_ms integer not null default 0,
  scroll_depth_pct integer not null default 0,
  click_count integer not null default 0,
  last_clicked_cta text not null default '',
  page_load_ms integer not null default 0,
  device_type text not null default 'desktop',
  browser text not null default '',
  os text not null default '',
  screen_resolution text not null default '',
  viewport text not null default '',
  timezone text not null default '',
  language text not null default '',
  theme text not null default 'light',
  ip_hash text not null default '',
  country text not null default '',
  country_code text not null default '',
  region text not null default '',
  city text not null default '',
  lat double precision,
  lng double precision,
  isp text not null default '',
  is_returning boolean not null default false,
  is_bot boolean not null default false,
  bot_name text not null default '',
  event_type text not null default 'pageview' check (event_type in ('pageview', 'ping', 'cta', 'chatbot', '404')),
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_created_at on public.analytics_events (created_at desc);
create index if not exists idx_analytics_path on public.analytics_events (path);
create index if not exists idx_analytics_session on public.analytics_events (session_id);
create index if not exists idx_analytics_event_type on public.analytics_events (event_type);

alter table public.analytics_events enable row level security;
grant insert on public.analytics_events to anon, authenticated;
grant select, delete on public.analytics_events to authenticated;

drop policy if exists "Anyone can insert analytics events" on public.analytics_events;
create policy "Anyone can insert analytics events"
  on public.analytics_events for insert
  to anon, authenticated
  with check (length(path) > 0 and length(session_id) > 0);

drop policy if exists "Admins can read analytics events" on public.analytics_events;
create policy "Admins can read analytics events"
  on public.analytics_events for select
  to authenticated
  using (public.is_admin_member());

drop policy if exists "Super admins can prune analytics events" on public.analytics_events;
create policy "Super admins can prune analytics events"
  on public.analytics_events for delete
  to authenticated
  using (public.is_super_admin());

-- 7. Crawler / Bot Hits Monitor
create table if not exists public.crawler_hits (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  user_agent text not null default '',
  bot_name text not null default 'Unknown Bot',
  ip_hash text not null default '',
  country text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_crawler_created_at on public.crawler_hits (created_at desc);
alter table public.crawler_hits enable row level security;
grant insert on public.crawler_hits to anon, authenticated;
grant select on public.crawler_hits to authenticated;

drop policy if exists "Anyone can record crawler hits" on public.crawler_hits;
create policy "Anyone can record crawler hits"
  on public.crawler_hits for insert
  to anon, authenticated
  with check (length(path) > 0);

drop policy if exists "Admins can read crawler hits" on public.crawler_hits;
create policy "Admins can read crawler hits"
  on public.crawler_hits for select
  to authenticated
  using (public.is_admin_member());

-- 8. Media Library
create table if not exists public.media_library (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null unique,
  public_url text not null,
  mime_type text not null default 'image/jpeg',
  size_bytes integer not null default 0,
  alt_text text not null default '',
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.media_library enable row level security;
grant select on public.media_library to anon, authenticated;
grant insert, update, delete on public.media_library to authenticated;

drop policy if exists "Public can read media metadata" on public.media_library;
create policy "Public can read media metadata"
  on public.media_library for select
  using (true);

drop policy if exists "Admins can manage media library" on public.media_library;
create policy "Admins can manage media library"
  on public.media_library for all
  to authenticated
  using (public.is_admin_member())
  with check (public.is_admin_member());

-- 9. Audit / Activity Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null default '',
  action text not null,
  entity_type text not null default '',
  entity_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_created_at on public.audit_logs (created_at desc);
alter table public.audit_logs enable row level security;
grant insert, select on public.audit_logs to authenticated;

drop policy if exists "Admins can write audit logs" on public.audit_logs;
create policy "Admins can write audit logs"
  on public.audit_logs for insert
  to authenticated
  with check (public.is_admin_member());

drop policy if exists "Admins can read audit logs" on public.audit_logs;
create policy "Admins can read audit logs"
  on public.audit_logs for select
  to authenticated
  using (public.is_admin_member());

-- 10. Scheduled Blog Auto-Publishing (pg_cron when enabled)
create or replace function public.publish_scheduled_blogs()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_count integer;
begin
  update public.blog_posts
  set status = 'published',
      published = true,
      published_at = coalesce(published_at, now()),
      updated_at = now()
  where status = 'scheduled'
    and scheduled_at is not null
    and scheduled_at <= now();

  get diagnostics updated_count = row_count;
  return updated_count;
end;
$$;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid)
    from cron.job
    where jobname = 'publish-scheduled-inforag-blogs';

    perform cron.schedule(
      'publish-scheduled-inforag-blogs',
      '* * * * *',
      'select public.publish_scheduled_blogs();'
    );
  end if;
exception when others then
  -- pg_cron not enabled on this project; ignore gracefully
  null;
end $$;
