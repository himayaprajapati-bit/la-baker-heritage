-- ============================================================
-- La Baker Heritage - Migration 002
-- Dynamic Menu Management (Unit/Kg, Price, Offer, Discount)
-- & Customer CRM Profile View
-- ============================================================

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

create policy "Anyone can view active menu items"
  on public.menu_items for select
  to anon, authenticated
  using (is_active = true);

create policy "Owner can manage menu items"
  on public.menu_items for all
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

drop trigger if exists trg_menu_items_updated_at on public.menu_items;
create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

-- Customer CRM summary view (security invoker)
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
