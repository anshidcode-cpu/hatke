-- =============================================================================
-- Hatke Indian D2C Storefront — Supabase Postgres Schema, RLS & Atomic RPCs
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Products
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name text not null,
  name_ml text,
  category text not null,
  category_slug text not null,
  price_inr integer not null check (price_inr > 0),
  mrp_inr integer check (mrp_inr is null or mrp_inr >= price_inr),
  cost_inr integer,
  image_url text not null,
  gallery jsonb not null default '[]'::jsonb,
  description text not null,
  benefits jsonb not null default '[]'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  net_quantity text not null default '1 Unit',
  country_of_origin text not null default 'India',
  manufacturer_details text not null default 'Hatke Bazaar Crafts, Kochi, Kerala 682001',
  is_3d_available boolean not null default false,
  is_active boolean not null default true,
  rating numeric(3,2) not null default 4.8,
  review_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Product Variants (Pack of 1 / Pack of 2 / Pack of 3)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  label text not null,
  pack_size integer not null default 1,
  price_inr integer not null check (price_inr > 0),
  mrp_inr integer not null check (mrp_inr >= price_inr),
  sku text unique not null,
  stock integer not null default 25 check (stock >= 0),
  is_popular boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Coupons
create table if not exists public.coupons (
  code text primary key,
  discount_percent integer not null default 0 check (discount_percent between 0 and 80),
  flat_discount_inr integer not null default 0 check (flat_discount_inr >= 0),
  min_subtotal_inr integer not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  shipping_address jsonb not null,
  pincode text not null,
  payment_method text not null check (payment_method in ('UPI', 'COD')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  status text not null default 'pending' check (status in ('pending', 'pending_confirmation', 'confirmed', 'shipped', 'delivered', 'rto', 'cancelled')),
  subtotal_inr integer not null,
  discount_inr integer not null default 0,
  upi_discount_inr integer not null default 0,
  shipping_fee_inr integer not null default 0,
  cod_fee_inr integer not null default 0,
  total_inr integer not null,
  coupon_code text,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  tracking_number text,
  tracking_url text,
  estimated_delivery text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  variant_id uuid references public.product_variants(id),
  product_name text not null,
  variant_label text,
  unit_price_inr integer not null,
  quantity integer not null check (quantity > 0),
  image_url text
);

-- 6. Webhook Events (Idempotency)
create table if not exists public.webhook_events (
  event_id text primary key,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now()
);

-- =============================================================================
-- Row Level Security (Least Privilege)
-- =============================================================================
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.webhook_events enable row level security;

-- Public read access for active catalog items & coupons
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products
  for select using (is_active = true);

drop policy if exists "Public read variants" on public.product_variants;
create policy "Public read variants" on public.product_variants
  for select using (true);

drop policy if exists "Public read active coupons" on public.coupons;
create policy "Public read active coupons" on public.coupons
  for select using (is_active = true);

-- Orders & webhooks are only mutated by server-side service role API routes
drop policy if exists "Service role full access orders" on public.orders;
create policy "Service role full access orders" on public.orders
  for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

drop policy if exists "Service role full access order_items" on public.order_items;
create policy "Service role full access order_items" on public.order_items
  for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

drop policy if exists "Service role full access webhooks" on public.webhook_events;
create policy "Service role full access webhooks" on public.webhook_events
  for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

-- =============================================================================
-- Atomic Stock Decrement RPC (Prevents Overselling Race Conditions)
-- =============================================================================
create or replace function public.decrement_stock(p_variant_id uuid, p_qty integer)
returns integer
language plpgsql
security definer
as $$
declare
  new_stock integer;
begin
  update public.product_variants
  set stock = stock - p_qty
  where id = p_variant_id
    and stock >= p_qty
  returning stock into new_stock;

  if not found then
    raise exception 'Insufficient stock for variant %', p_variant_id;
  end if;

  return new_stock;
end;
$$;
