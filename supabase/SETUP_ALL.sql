-- ============================================================
-- La Baker Heritage (Boisar, District Palghar)
-- ONE-CLICK FULL SUPABASE SETUP SCRIPT
-- Project: https://fcqmemwvjeyghbupckip.supabase.co
-- Run this once in: Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

create extension if not exists pgcrypto;

-- 1. PROFILES TABLE (Customer Accounts)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  email text not null default '',
  customer_segment text not null default 'office'
    check (customer_segment in ('student', 'school', 'office', 'hospital_gym', 'family', 'event')),
  boisar_area text not null default 'Boisar West',
  default_address text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Owner can view all profiles" on public.profiles;
create policy "Owner can view all profiles"
  on public.profiles for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

-- 2. ORDERS TABLE
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  customer_segment text not null default 'office',
  order_type text not null default 'standard'
    check (order_type in ('standard', 'meal_plan', 'kitty_party')),
  fulfillment_type text not null
    check (fulfillment_type in ('home_delivery', 'takeaway')),
  boisar_area text,
  delivery_address text,
  scheduled_date date not null,
  meal_slot text not null default 'Lunch (12:00 PM - 2:00 PM)',
  payment_method text not null
    check (payment_method in ('razorpay', 'cod', 'pay_at_counter')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'cod_due', 'failed', 'refunded')),
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  subtotal_inr numeric(10, 2) not null check (subtotal_inr >= 0),
  delivery_charge_inr numeric(10, 2) not null default 0 check (delivery_charge_inr >= 0),
  total_inr numeric(10, 2) not null check (total_inr >= 0),
  special_instructions text,
  kitty_party_details jsonb,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user_id on public.orders (user_id);
create index if not exists idx_orders_scheduled_date on public.orders (scheduled_date);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

alter table public.orders enable row level security;

drop policy if exists "Customers can view own orders" on public.orders;
create policy "Customers can view own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Customers can create own orders" on public.orders;
create policy "Customers can create own orders"
  on public.orders for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owner can view all orders" on public.orders;
create policy "Owner can view all orders"
  on public.orders for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

drop policy if exists "Owner can update all orders" on public.orders;
create policy "Owner can update all orders"
  on public.orders for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

-- 3. ORDER ITEMS TABLE
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  item_id text not null,
  item_name text not null,
  category text not null,
  dietary_type text not null default 'veg'
    check (dietary_type in ('veg', 'non_veg', 'vegan', 'jain')),
  variant_label text,
  quantity integer not null check (quantity > 0),
  unit_price_inr numeric(10, 2) not null check (unit_price_inr >= 0),
  line_total_inr numeric(10, 2) not null check (line_total_inr >= 0),
  notes text
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

alter table public.order_items enable row level security;

drop policy if exists "Customers can view own order items" on public.order_items;
create policy "Customers can view own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

drop policy if exists "Customers can insert own order items" on public.order_items;
create policy "Customers can insert own order items"
  on public.order_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

drop policy if exists "Owner can view all order items" on public.order_items;
create policy "Owner can view all order items"
  on public.order_items for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

-- 4. DYNAMIC MENU ITEMS TABLE (CMS + Unit/Kg + Offers/Discounts)
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  category text not null,
  sub_category text,
  dietary_type text not null default 'veg'
    check (dietary_type in ('veg', 'non_veg', 'vegan', 'jain')),
  price_inr numeric(10, 2) not null check (price_inr >= 0),
  discount_percent numeric(5, 2) not null default 0 check (discount_percent >= 0 and discount_percent <= 90),
  offer_label text,
  unit_label text not null default '1 Plate',
  weight_kg text,
  image text not null default '/images/thali-veg.jpg',
  audience_tags jsonb not null default '[]'::jsonb,
  description text not null default '',
  includes jsonb not null default '[]'::jsonb,
  ingredients_detail text,
  marination_or_note text,
  calories text,
  protein text,
  badge text,
  drink_sizes jsonb,
  plan_duration text,
  plan_days integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;

drop policy if exists "Anyone can view active menu items" on public.menu_items;
create policy "Anyone can view active menu items"
  on public.menu_items for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Owner can manage menu items" on public.menu_items;
create policy "Owner can manage menu items"
  on public.menu_items for all
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

-- 5. TRIGGERS
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists trg_menu_items_updated_at on public.menu_items;
create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, email, boisar_area, default_address)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'boisar_area', 'Boisar West'),
    coalesce(new.raw_user_meta_data ->> 'default_address', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. SECURITY-INVOKER VIEWS
create or replace view public.tomorrow_prep_summary
with (security_invoker = true)
as
select
  o.scheduled_date,
  o.meal_slot,
  oi.category,
  oi.item_name,
  oi.variant_label,
  oi.dietary_type,
  sum(oi.quantity) as total_quantity
from public.orders o
join public.order_items oi on oi.order_id = o.id
where o.status <> 'cancelled'
group by o.scheduled_date, o.meal_slot, oi.category, oi.item_name, oi.variant_label, oi.dietary_type;

create or replace view public.customer_crm_summary
with (security_invoker = true)
as
select
  coalesce(o.user_id::text, o.customer_phone) as customer_key,
  max(o.customer_name) as customer_name,
  o.customer_phone,
  max(o.customer_email) as customer_email,
  max(o.customer_segment) as customer_segment,
  max(o.boisar_area) as boisar_area,
  max(o.delivery_address) as last_address,
  count(o.id) as total_orders,
  coalesce(sum(case when o.status <> 'cancelled' then o.total_inr else 0 end), 0) as total_spent_inr,
  max(o.created_at) as last_order_at
from public.orders o
group by coalesce(o.user_id::text, o.customer_phone), o.customer_phone;
