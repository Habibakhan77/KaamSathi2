-- ====================================================================
-- KaamSaathi — 0006 replace "Deep Cleaning" with "Nanny & Home Care"
--
-- A category's id is also its URL slug (/services?cat=<id>), so the new
-- service gets the id 'nanny'. Anything that pointed at 'cleaning'
-- (providers, jobs, bookings) is moved to 'nanny' first, then the old
-- 'cleaning' row is removed. Everything runs in one transaction.
-- Safe to re-run: the second run changes nothing.
-- ====================================================================

begin;

insert into public.categories
  (id, name, name_urdu, name_pashto, icon, description, popular_tasks, base_price_pkr, sort_order)
values
  ('nanny', 'Nanny & Home Care', 'آیا اور گھریلو دیکھ بھال', 'د ماشومانو ساتنه او د کور پاملرنه', 'Baby',
   'Book a trusted nanny for child care and home care',
   array['Daytime Child Care', 'Full-Day Nanny', 'Newborn & Mother Care', 'Elderly Companion Care'], 400, 2)
on conflict (id) do update set
  name = excluded.name, name_urdu = excluded.name_urdu, name_pashto = excluded.name_pashto,
  icon = excluded.icon, description = excluded.description, popular_tasks = excluded.popular_tasks,
  base_price_pkr = excluded.base_price_pkr, sort_order = excluded.sort_order, is_active = true;

-- Move every reference from the old category to the new one.
update public.providers set category_id = 'nanny' where category_id = 'cleaning';
update public.jobs      set category_id = 'nanny' where category_id = 'cleaning';
update public.bookings  set category_id = 'nanny' where category_id = 'cleaning';

delete from public.categories where id = 'cleaning';

-- Nanny & Home Care is shown second, right after Electrician.
update public.categories as c
set sort_order = v.sort_order
from (values
  ('electrician',   1),
  ('nanny',         2),
  ('plumber',       3),
  ('ac-technician', 4),
  ('carpenter',     5),
  ('solar',         6),
  ('painter',       7),
  ('appliance',     8)
) as v(id, sort_order)
where c.id = v.id;

commit;
