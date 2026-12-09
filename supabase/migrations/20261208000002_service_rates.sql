-- ====================================================================
-- KaamSaathi — 0007 service pricing
--
-- * categories.visit_charge_pkr / pricing_unit: how a service is charged
--   ("visit charge" for trades, "per hour" for Nanny & Home Care).
-- * service_rates: the fixed labour rates shown on /services/<slug>.
-- * category_booking_counts(): bookings per category (totals only, no
--   customer data) for the homepage "Most Booked Services" row.
--
-- Prices are typical Swat labour rates in PKR, parts not included.
-- Safe to re-run: columns and the table are created only if missing and
-- every rate is upserted by (category_id, name).
-- ====================================================================

begin;

-- --------------------------------------------------------------------
-- Category pricing columns
-- --------------------------------------------------------------------
alter table public.categories
  add column if not exists visit_charge_pkr integer not null default 0 check (visit_charge_pkr >= 0),
  add column if not exists pricing_unit     text    not null default 'visit charge';

update public.categories as c
set visit_charge_pkr = v.visit_charge_pkr, pricing_unit = v.pricing_unit
from (values
  ('electrician',   300, 'visit charge'),
  ('nanny',           0, 'per hour'),
  ('plumber',       300, 'visit charge'),
  ('ac-technician', 500, 'visit charge'),
  ('carpenter',     300, 'visit charge'),
  ('solar',         500, 'visit charge'),
  ('painter',       300, 'visit charge'),
  ('appliance',     300, 'visit charge')
) as v(id, visit_charge_pkr, pricing_unit)
where c.id = v.id;

-- --------------------------------------------------------------------
-- Labour rates
-- --------------------------------------------------------------------
create table if not exists public.service_rates (
  id          bigint generated always as identity primary key,
  category_id text    not null references public.categories (id) on delete cascade,
  name        text    not null check (char_length(name) between 2 and 80),
  name_urdu   text    not null default '',
  price_pkr   integer not null check (price_pkr >= 0),
  unit        text    not null default '',
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (category_id, name)
);

create index if not exists service_rates_category_idx on public.service_rates (category_id, sort_order);

alter table public.service_rates enable row level security;

drop policy if exists "service_rates: anyone reads active" on public.service_rates;
create policy "service_rates: anyone reads active" on public.service_rates
  for select to anon, authenticated using (is_active or (select public.is_admin()));

drop policy if exists "service_rates: admin manages" on public.service_rates;
create policy "service_rates: admin manages" on public.service_rates
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

grant select on public.service_rates to anon, authenticated;
grant insert, update, delete on public.service_rates to authenticated;
grant all on public.service_rates to service_role;

insert into public.service_rates (category_id, name, name_urdu, price_pkr, unit, sort_order) values
  -- Electrician (visit charge PKR 300)
  ('electrician', 'Ceiling fan installation',    'چھت کے پنکھے کی تنصیب',        500, 'per fan',     1),
  ('electrician', 'Breaker replacement',         'بریکر کی تبدیلی',               400, 'per breaker', 2),
  ('electrician', 'Wiring',                      'وائرنگ',                        350, 'per point',   3),
  ('electrician', 'UPS / inverter installation', 'یو پی ایس / انورٹر کی تنصیب',  1500, 'per unit',    4),
  ('electrician', 'Light fitting',               'لائٹ کی فٹنگ',                  200, 'per light',   5),
  ('electrician', 'Switchboard repair',          'سوئچ بورڈ کی مرمت',             300, 'per board',   6),
  -- Nanny & Home Care (no visit charge, priced per hour)
  ('nanny', 'Hourly child care',    'فی گھنٹہ بچوں کی دیکھ بھال',   400, 'per hour',  1),
  ('nanny', 'Half day (5 hours)',   'آدھا دن (5 گھنٹے)',            1800, 'per half day', 2),
  ('nanny', 'Full day (10 hours)',  'پورا دن (10 گھنٹے)',           3000, 'per day',   3),
  ('nanny', 'Monthly full-time',    'ماہانہ کل وقتی',              35000, 'per month', 4),
  -- Plumber (visit charge PKR 300)
  ('plumber', 'Leak repair',            'لیکج کی مرمت',           400, 'per point',  1),
  ('plumber', 'Tap or mixer replacement', 'نل / مکسر کی تبدیلی',   500, 'per tap',    2),
  ('plumber', 'Flush tank repair',      'فلش ٹینک کی مرمت',       700, 'per tank',   3),
  ('plumber', 'Geyser installation',    'گیزر کی تنصیب',         2000, 'per geyser', 4),
  ('plumber', 'Blocked drain clearing', 'بند نالی کھولنا',         800, 'per drain',  5),
  -- AC Technician (visit charge PKR 500)
  ('ac-technician', 'AC service (full wash)',  'اے سی سروس (مکمل دھلائی)',  2500, 'per unit',  1),
  ('ac-technician', 'Gas refill',              'گیس ری فل',                5500, 'per unit',  2),
  ('ac-technician', 'Split AC installation',   'اسپلٹ اے سی کی تنصیب',      4000, 'per unit',  3),
  ('ac-technician', 'PCB repair',              'پی سی بی کی مرمت',          3000, 'per board', 4),
  ('ac-technician', 'AC removal or shifting',  'اے سی اتارنا / منتقلی',     1500, 'per unit',  5),
  -- Carpenter (visit charge PKR 300)
  ('carpenter', 'Door lock replacement',  'تالے کی تبدیلی',          600, 'per lock',   1),
  ('carpenter', 'Door repair or alignment', 'دروازے کی مرمت',        800, 'per door',   2),
  ('carpenter', 'Cabinet hinge fix',      'قبضے کی مرمت',            250, 'per hinge',  3),
  ('carpenter', 'Furniture assembly',     'فرنیچر کی جوڑائی',        1200, 'per item',   4),
  ('carpenter', 'Wood polish',            'لکڑی کی پالش',            150, 'per sq ft',  5),
  -- Solar & Inverter (visit charge PKR 500)
  ('solar', 'Solar panel installation',   'سولر پینل کی تنصیب',          1000, 'per panel',    1),
  ('solar', 'Inverter installation & setup', 'انورٹر کی تنصیب اور سیٹنگ', 3000, 'per inverter', 2),
  ('solar', 'Panel cleaning',             'پینل کی صفائی',                150, 'per panel',    3),
  ('solar', 'Battery installation',       'بیٹری کی تنصیب',               800, 'per battery',  4),
  ('solar', 'Wiring inspection',          'وائرنگ کا معائنہ',            1500, 'per system',   5),
  -- Painter & Finisher (visit charge PKR 300)
  ('painter', 'Room paint (emulsion)',  'کمرے کا رنگ (ایملشن)',   20, 'per sq ft', 1),
  ('painter', 'Wall putty',             'دیوار پر پٹی',           15, 'per sq ft', 2),
  ('painter', 'Dampness (seelan) treatment', 'سیلن کا علاج',      60, 'per sq ft', 3),
  ('painter', 'Ceiling distemper',      'چھت پر ڈسٹمپر',          12, 'per sq ft', 4),
  ('painter', 'Door paint or polish',   'دروازے کا رنگ / پالش', 1500, 'per door',  5),
  -- Appliance Repair (visit charge PKR 300)
  ('appliance', 'Washing machine repair', 'واشنگ مشین کی مرمت',     1200, 'per machine', 1),
  ('appliance', 'Refrigerator repair',    'فریج کی مرمت',           1500, 'per fridge',  2),
  ('appliance', 'Fridge gas refill',      'فریج میں گیس بھرنا',     3500, 'per fridge',  3),
  ('appliance', 'Microwave repair',       'مائیکرو ویو کی مرمت',     800, 'per unit',    4),
  ('appliance', 'Water dispenser repair', 'واٹر ڈسپنسر کی مرمت',     900, 'per unit',    5)
on conflict (category_id, name) do update set
  name_urdu = excluded.name_urdu, price_pkr = excluded.price_pkr, unit = excluded.unit,
  sort_order = excluded.sort_order, is_active = true;

-- --------------------------------------------------------------------
-- Bookings per category (aggregate only) for "Most Booked Services"
-- --------------------------------------------------------------------
create or replace function public.category_booking_counts()
returns table (category_id text, bookings bigint)
language sql stable security definer
set search_path = ''
as $$
  select b.category_id, count(*)::bigint as bookings
  from public.bookings b
  group by b.category_id
$$;

revoke execute on function public.category_booking_counts() from public;
grant execute on function public.category_booking_counts() to anon, authenticated;

commit;

-- Make the API pick up the new table, columns and function immediately.
notify pgrst, 'reload schema';
