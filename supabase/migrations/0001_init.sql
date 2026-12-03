-- =====================================================================
-- JEZKA. — database schema, row level security and storage
-- Run in the Supabase SQL editor (or `supabase db push`).
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Roles: a single admin role for v1, with room for "editor" later.
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null default 'admin' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid() and a.role = 'admin');
$$;

-- Helper for granting access by email from the SQL editor:  select public.make_admin('you@example.com');
create or replace function public.make_admin(admin_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(admin_email);
  if uid is null then raise exception 'No auth user with that email'; end if;
  insert into public.admins (user_id, role) values (uid, 'admin') on conflict (user_id) do update set role = 'admin';
end;
$$;
revoke all on function public.make_admin(text) from public, anon, authenticated;

-- updated_at trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

-- ---------------------------------------------------------------------
-- Media library (files live in Storage; only path + metadata here)
-- ---------------------------------------------------------------------
create table if not exists public.media_assets (
  id           uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  file_name    text not null,
  file_type    text not null check (file_type in ('image', 'video')),
  mime_type    text not null,
  file_size    bigint not null check (file_size > 0),
  width        int,
  height       int,
  alt_text     text not null default '',
  caption      text not null default '',
  focal_point  text not null default '50% 50%',
  uploaded_at  timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger media_assets_touch before update on public.media_assets for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Site settings (single row, id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id              int primary key default 1 check (id = 1),
  display_name    text not null default 'Jezka',
  full_name       text not null default 'Jessica Massie',
  positioning     text not null default 'Social Media Strategist & Content Creator',
  bio_short       text not null default '',
  bio_long        text not null default '',
  email           text not null default '',
  location        text not null default '',
  social_links    jsonb not null default '{}'::jsonb,
  hero_asset_id   uuid references public.media_assets (id) on delete set null,
  about_asset_id  uuid references public.media_assets (id) on delete set null,
  og_asset_id     uuid references public.media_assets (id) on delete set null,
  content         jsonb not null default '{}'::jsonb,  -- homepage + about page copy
  seo_title       text not null default '',
  seo_description text not null default '',
  updated_at      timestamptz not null default now()
);
create trigger site_settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Portfolio
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(title) between 1 and 200),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  subtitle        text not null default '',
  category        text not null,
  tags            text[] not null default '{}',
  client          text not null default '',
  year            int check (year between 1990 and 2100),
  role            text not null default '',
  services        text[] not null default '{}',
  credits         text not null default '',
  summary         text not null default '',
  overview        text not null default '',
  challenge       text not null default '',
  objectives      text not null default '',
  strategy        text not null default '',
  execution       text not null default '',
  deliverables    text not null default '',
  results         text not null default '',
  cover_asset_id  uuid references public.media_assets (id) on delete set null,
  video_url       text not null default '',
  video_asset_id  uuid references public.media_assets (id) on delete set null,
  video_poster_asset_id uuid references public.media_assets (id) on delete set null,
  video_aspect    text not null default '16:9' check (video_aspect in ('16:9', '9:16')),
  status          text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  featured        boolean not null default false,
  sort_order      int not null default 0,
  seo_title       text not null default '',
  seo_description text not null default '',
  is_demo         boolean not null default false,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists projects_public_idx on public.projects (status, featured, sort_order);
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();

create table if not exists public.project_media (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects (id) on delete cascade,
  asset_id    uuid not null references public.media_assets (id) on delete cascade,
  alt_text    text not null default '',
  caption     text not null default '',
  sort_order  int not null default 0
);
create index if not exists project_media_project_idx on public.project_media (project_id, sort_order);

-- ---------------------------------------------------------------------
-- Journal
-- ---------------------------------------------------------------------
create table if not exists public.journal_posts (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(title) between 1 and 200),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category        text not null check (category in ('Creative Notes', 'Work & Growth', 'Personal Reflections', 'Faith & Life')),
  excerpt         text not null default '',
  body            text not null default '',
  cover_asset_id  uuid references public.media_assets (id) on delete set null,
  status          text not null default 'draft' check (status in ('draft', 'published')),
  featured        boolean not null default false,
  seo_title       text not null default '',
  seo_description text not null default '',
  is_demo         boolean not null default false,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists journal_public_idx on public.journal_posts (status, published_at desc);
create trigger journal_touch before update on public.journal_posts for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Digital shop
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(title) between 1 and 200),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  tagline         text not null default '',
  category        text not null default '',
  description     text not null default '',
  price           numeric(12, 2) check (price >= 0),
  currency        text not null default 'IDR',
  included_items  text[] not null default '{}',
  benefits        text[] not null default '{}',
  lynk_url        text not null default '' check (lynk_url = '' or lynk_url ~ '^https://'),
  cover_asset_id  uuid references public.media_assets (id) on delete set null,
  availability    text not null default 'available' check (availability in ('available', 'coming_soon', 'sold_out')),
  status          text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order      int not null default 0,
  seo_title       text not null default '',
  seo_description text not null default '',
  is_demo         boolean not null default false,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

create table if not exists public.product_media (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  asset_id    uuid not null references public.media_assets (id) on delete cascade,
  alt_text    text not null default '',
  caption     text not null default '',
  sort_order  int not null default 0
);
create index if not exists product_media_product_idx on public.product_media (product_id, sort_order);

-- ---------------------------------------------------------------------
-- Contact inbox
-- ---------------------------------------------------------------------
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 3 and 254),
  subject     text not null default '' check (char_length(subject) <= 200),
  message     text not null check (char_length(message) between 1 and 5000),
  status      text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  created_at  timestamptz not null default now()
);
create index if not exists contact_status_idx on public.contact_messages (status, created_at desc);

-- ---------------------------------------------------------------------
-- Rate limiting (server-only, called with the service role key)
-- ---------------------------------------------------------------------
create table if not exists public.rate_limits (
  key          text primary key,
  window_start timestamptz not null default now(),
  hits         int not null default 0
);

create or replace function public.hit_rate_limit(p_key text, p_max int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare r public.rate_limits;
begin
  insert into public.rate_limits as rl (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits = case when rl.window_start < now() - make_interval(secs => p_window_seconds) then 1 else rl.hits + 1 end,
        window_start = case when rl.window_start < now() - make_interval(secs => p_window_seconds) then now() else rl.window_start end
  returning * into r;
  return r.hits <= p_max;  -- true = allowed
end;
$$;
revoke all on function public.hit_rate_limit(text, int, int) from public, anon, authenticated;

-- =====================================================================
-- Row level security
-- =====================================================================
alter table public.admins           enable row level security;
alter table public.media_assets     enable row level security;
alter table public.site_settings    enable row level security;
alter table public.projects         enable row level security;
alter table public.project_media    enable row level security;
alter table public.journal_posts    enable row level security;
alter table public.products         enable row level security;
alter table public.product_media    enable row level security;
alter table public.contact_messages enable row level security;
alter table public.rate_limits      enable row level security;  -- no policies: service role only

-- admins: a user can see their own row (used to verify access); only SQL editor can grant.
create policy "admins self read" on public.admins for select to authenticated using (user_id = auth.uid());

-- Public read
create policy "settings public read" on public.site_settings for select using (true);
create policy "media public read" on public.media_assets for select using (true);
create policy "projects public read" on public.projects for select
  using (status = 'published' and not is_demo);
create policy "project media public read" on public.project_media for select
  using (exists (select 1 from public.projects p where p.id = project_id and p.status = 'published' and not p.is_demo));
create policy "journal public read" on public.journal_posts for select
  using (status = 'published' and not is_demo and (published_at is null or published_at <= now()));
create policy "products public read" on public.products for select
  using (status = 'published' and not is_demo);
create policy "product media public read" on public.product_media for select
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published' and not p.is_demo));

-- Public contact form: insert only, always as unread.
create policy "contact public insert" on public.contact_messages for insert to anon, authenticated
  with check (status = 'unread');

-- Admin full access
create policy "settings admin" on public.site_settings    for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "media admin"    on public.media_assets     for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "projects admin" on public.projects         for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "pmedia admin"   on public.project_media    for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "journal admin"  on public.journal_posts    for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "products admin" on public.products         for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "prmedia admin"  on public.product_media    for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "contact admin"  on public.contact_messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
-- Storage: public-read "media" bucket; only admins can write.
-- The bucket itself enforces allowed types and a 100 MB ceiling.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 104857600,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "media bucket public read" on storage.objects for select using (bucket_id = 'media');
create policy "media bucket admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media bucket admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media bucket admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- Settings row always exists
insert into public.site_settings (id) values (1) on conflict (id) do nothing;
