-- ============================================================
-- HYCK E-Commerce — Production Supabase Postgres Schema
-- Follows Supabase Postgres Best Practices (RLS, Indexes, Triggers)
-- ============================================================

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ============================================================
-- 1. Admin Users (Allowlist for /admin authorization)
-- ============================================================
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'editor')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_admin_users_user_id on public.admin_users(user_id);
create index if not exists idx_admin_users_email on public.admin_users(email);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
       or lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  );
$$;

-- ============================================================
-- 2. Categories (7 core HYCK categories + extensible)
-- ============================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text not null default '',
  image_public_id text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_categories_slug on public.categories(slug);
create index if not exists idx_categories_active_sort on public.categories(is_active, sort_order);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 3. Products
-- ============================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  short_description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  compare_at_price numeric(10, 2),
  category_id uuid references public.categories(id) on delete set null,
  category_slug text not null,
  category_name text not null,
  images jsonb not null default '[]'::jsonb,
  video_url text,
  video_public_id text,
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  stock integer not null default 0 check (stock >= 0),
  sku text not null unique,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  rating numeric(2, 1) not null default 4.8,
  reviews_count integer not null default 0,
  collection_tag text,
  fabric_care text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_category_slug on public.products(category_slug);
create index if not exists idx_products_active_created on public.products(is_active, created_at desc);
create index if not exists idx_products_new_arrival on public.products(is_new_arrival) where is_active = true;
create index if not exists idx_products_best_seller on public.products(is_best_seller) where is_active = true;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 4. Community Unboxing Videos ("Unboxed by HYCK Community")
-- ============================================================
create table if not exists public.community_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  creator_name text not null,
  creator_handle text not null default '',
  caption text,
  video_url text not null,
  video_public_id text,
  thumbnail_url text not null,
  thumbnail_public_id text,
  duration text not null default '0:30',
  product_id uuid references public.products(id) on delete set null,
  product_name text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_community_videos_active_sort on public.community_videos(is_active, sort_order);

-- ============================================================
-- 5. Orders
-- ============================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  shipping_fee numeric(10, 2) not null default 0,
  discount numeric(10, 2) not null default 0,
  total numeric(10, 2) not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_method text not null default 'razorpay' check (payment_method in ('razorpay', 'cod')),
  razorpay_order_id text,
  razorpay_payment_id text,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_orders_order_number on public.orders(order_number);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 6. Store Settings (Announcements & Hero Slides)
-- ============================================================
create table if not exists public.store_settings (
  id text primary key default 'default',
  announcements jsonb not null default '[]'::jsonb,
  hero_slides jsonb not null default '[]'::jsonb,
  free_shipping_threshold numeric(10, 2) not null default 999,
  standard_shipping_fee numeric(10, 2) not null default 99,
  updated_at timestamptz not null default timezone('utc', now())
);

-- ============================================================
-- 7. Row Level Security (RLS)
-- ============================================================
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.community_videos enable row level security;
alter table public.orders enable row level security;
alter table public.store_settings enable row level security;

-- Admin Users policies
create policy "Admins can view admin_users"
  on public.admin_users for select
  using (public.is_admin());

-- Categories policies
create policy "Public can view active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Products policies
create policy "Public can view active products"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- Community videos policies
create policy "Public can view active community videos"
  on public.community_videos for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage community videos"
  on public.community_videos for all
  using (public.is_admin())
  with check (public.is_admin());

-- Orders policies
create policy "Anyone can create an order"
  on public.orders for insert
  with check (true);

create policy "Admins can view and manage orders"
  on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());

-- Store settings policies
create policy "Public can view store settings"
  on public.store_settings for select
  using (true);

create policy "Admins can manage store settings"
  on public.store_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================
-- 8. Role Grants (Required for Modern Supabase Publishable Keys)
-- RLS policies above still strictly enforce read/admin access.
-- ============================================================
grant usage on schema public to anon, authenticated;

grant select on
  public.categories,
  public.products,
  public.community_videos,
  public.store_settings
to anon, authenticated;

grant insert on public.orders to anon, authenticated;

grant all on
  public.categories,
  public.products,
  public.community_videos,
  public.orders,
  public.store_settings,
  public.admin_users
to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
