-- Prakash Service Center: initial schema.
-- Authorisation is enforced in the application layer (server actions / route handlers),
-- because the app connects as a single database role. See docs/SECURITY.md.

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  full_name text not null default '',
  password_hash text not null,
  role text not null check (role in ('super_admin','content_editor','blog_author')),
  disabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz
);
create unique index users_email_key on users (lower(email));

create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  user_agent text,
  ip text
);
create index sessions_user_idx on sessions (user_id);
create index sessions_expiry_idx on sessions (expires_at);

create table password_resets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table media_assets (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  mime text not null,
  size integer not null check (size >= 0),
  width integer,
  height integer,
  title text not null default '',
  alt text not null default '',
  caption text not null default '',
  folder text not null default '',
  data bytea not null,
  version integer not null default 1,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index media_assets_created_idx on media_assets (created_at desc) where deleted_at is null;

create table pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,               -- 'home', 'services', ...
  path text not null unique,               -- '/', '/services', ...
  title text not null,                     -- name shown in the admin
  legacy_path text,                        -- old URL, e.g. '/services.html' (301 redirect target)
  status text not null default 'published' check (status in ('draft','published')),
  seo_draft jsonb not null default '{}'::jsonb,
  seo_published jsonb not null default '{}'::jsonb,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  updated_by uuid references users(id) on delete set null
);

create table page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references pages(id) on delete cascade,
  type text not null,
  label text not null,
  position integer not null,
  position_published integer,
  enabled boolean not null default true,
  enabled_published boolean,
  removed boolean not null default false,  -- removed in draft; deleted on next publish
  draft jsonb not null,
  published jsonb,                         -- null until first publish; public site reads only this
  updated_at timestamptz not null default now(),
  updated_by uuid references users(id) on delete set null
);
create index page_sections_page_idx on page_sections (page_id, position);

create table content_versions (
  id uuid primary key default gen_random_uuid(),
  entity text not null,                    -- 'page'
  entity_id uuid not null,
  label text not null default '',
  snapshot jsonb not null,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index content_versions_entity_idx on content_versions (entity, entity_id, created_at desc);

create table site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references users(id) on delete set null
);

create table nav_items (
  id uuid primary key default gen_random_uuid(),
  menu text not null check (menu in ('header','footer_services','footer_links')),
  parent_id uuid references nav_items(id) on delete cascade,
  label text not null,
  href text not null,
  new_tab boolean not null default false,
  enabled boolean not null default true,
  position integer not null default 0
);
create index nav_items_menu_idx on nav_items (menu, position);

create table authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  bio text not null default '',
  avatar_media_id uuid references media_assets(id) on delete set null,
  user_id uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default ''
);
create table blog_tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_json jsonb,
  content_html text not null default '',   -- sanitised on save; the only HTML ever rendered publicly
  status text not null default 'draft' check (status in ('draft','scheduled','published','archived')),
  scheduled_at timestamptz,
  published_at timestamptz,
  featured boolean not null default false,
  author_id uuid references authors(id) on delete set null,
  category_id uuid references blog_categories(id) on delete set null,
  featured_media_id uuid references media_assets(id) on delete set null,
  featured_alt text not null default '',
  seo jsonb not null default '{}'::jsonb,
  reading_minutes integer not null default 1,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  search tsvector generated always as (
    to_tsvector('english', coalesce(title,'') || ' ' || coalesce(excerpt,''))
  ) stored,
  constraint scheduled_needs_date check (status <> 'scheduled' or scheduled_at is not null)
);
create index blog_posts_status_idx on blog_posts (status, published_at desc);
create index blog_posts_search_idx on blog_posts using gin (search);
create index blog_posts_category_idx on blog_posts (category_id);

create table blog_post_tags (
  post_id uuid not null references blog_posts(id) on delete cascade,
  tag_id uuid not null references blog_tags(id) on delete cascade,
  primary key (post_id, tag_id)
);
create index blog_post_tags_tag_idx on blog_post_tags (tag_id);

create table blog_revisions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references blog_posts(id) on delete cascade,
  title text not null,
  excerpt text not null default '',
  content_json jsonb,
  content_html text not null default '',
  reason text not null default 'save',
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index blog_revisions_post_idx on blog_revisions (post_id, created_at desc);

create table enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  device text not null default '',
  service_mode text not null default '',
  message text not null,
  source_page text not null default '',
  utm jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new','contacted','booked','completed','closed','spam')),
  notes text not null default '',
  integration_log jsonb not null default '[]'::jsonb,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_created_idx on enquiries (created_at desc);
create index enquiries_status_idx on enquiries (status);

create table redirects (
  id uuid primary key default gen_random_uuid(),
  from_path text not null unique,
  to_path text not null,
  status_code integer not null default 301 check (status_code in (301,302,307,308)),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table activity_logs (
  id bigserial primary key,
  actor_id uuid references users(id) on delete set null,
  actor_email text,
  action text not null,
  entity text not null default '',
  entity_id text not null default '',
  summary text not null default '',
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index activity_logs_created_idx on activity_logs (created_at desc);

create table rate_limits (
  key text primary key,
  window_start timestamptz not null,
  count integer not null default 0
);
