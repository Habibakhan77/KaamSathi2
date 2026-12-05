-- ====================================================================
-- KaamSaathi — 0004 reference data (real, not demo)
-- Service categories, every Swat area, and provider subscription plans.
-- Safe to re-run: existing rows are updated in place.
-- Demo users/providers/jobs are NOT here; see supabase/seed/demo.ts.
-- ====================================================================

insert into public.categories
  (id, name, name_urdu, name_pashto, icon, description, popular_tasks, base_price_pkr, sort_order)
values
  ('electrician', 'Electrician', 'الیکٹریشن', 'برېښنا کار (الیکٹریشن)', 'Zap',
   'Wiring, breaker replacement, UPS, lighting, and short-circuit troubleshooting.',
   array['Breaker Tripping Fix', 'UPS/Solar Wiring', 'Ceiling Fan Installation', 'Room Wiring Check'], 600, 1),
  ('plumber', 'Plumber', 'پلمبر', 'پلمبر (نل ساز)', 'Wrench',
   'Pipe repairs, drain unblocking, bathroom sanitary fixtures, and geyser installation.',
   array['Concealed Pipe Leakage', 'Motor & Pump Repair', 'Geyser Gas/Electric Setup', 'Drain Cleaning'], 500, 2),
  ('ac-technician', 'AC Technician', 'اے سی ٹیکنیشن', 'د اے سي ماهر', 'Wind',
   'Split and inverter AC servicing, gas charging (R410/R32), PCB repair, and mounting.',
   array['Deep Chemical Wash', 'Refrigerant Gas Refill', 'Indoor Unit Water Drip', 'Compressor Diagnostics'], 1000, 3),
  ('carpenter', 'Carpenter', 'بڑھئی / کارپینٹر', 'ترکاڼ (کارپینټر)', 'Hammer',
   'Wood polishing, kitchen cabinet fabrication, lock fixing, and wardrobe maintenance.',
   array['Door Jam Repair & Lock', 'Kitchen Hinge Fix', 'Sofa & Bed Frame Repair', 'Lacquer Polish Touchup'], 800, 4),
  ('solar', 'Solar & Inverter', 'سولر اور انورٹر', 'سولر او انورټر', 'Sun',
   'Solar panel arrays, net-metering synchronization, battery banks, and hybrid inverters.',
   array['Inverter Settings Tuning', 'Solar Structure Mounting', 'Battery Hydrometer Test', 'Wiring Inspection'], 1200, 5),
  ('painter', 'Painter & Finisher', 'پینٹر', 'رنګمال (پینټر)', 'Paintbrush',
   'Interior and exterior emulsion, weather-sheet, wall putty, and moisture dampness treatment.',
   array['Single Room Repaint', 'Wall Dampness (Seelan) Treatment', 'Ceiling Distemper', 'Door Polish'], 1500, 6),
  ('cleaning', 'Deep Cleaning', 'صفائی کی خدمات', 'د کور صفائي', 'Sparkles',
   'Water tank sanitation, sofa deep extraction wash, carpet vacuuming, and post-construction scrubbing.',
   array['Overhead Tank Cleaning', '5-Seater Sofa Wash', 'Post-Paint Deep Wash', 'Kitchen Degreasing'], 1200, 7),
  ('appliance', 'Appliance Repair', 'گھریلو سامان کی مرمت', 'د کورني سامان جوړول', 'Tv',
   'Washing machine, microwave oven, refrigerator compressor, and water dispenser overhaul.',
   array['Washing Machine Motor', 'Microwave Heating Fix', 'Fridge Thermostat / Gas', 'Dispenser Cooling'], 700, 8)
on conflict (id) do update set
  name = excluded.name, name_urdu = excluded.name_urdu, name_pashto = excluded.name_pashto,
  icon = excluded.icon, description = excluded.description, popular_tasks = excluded.popular_tasks,
  base_price_pkr = excluded.base_price_pkr, sort_order = excluded.sort_order;

insert into public.areas (id, name, sort_order) values
  ('mingora',      'Mingora',      1),
  ('saidu-sharif', 'Saidu Sharif', 2),
  ('kanju',        'Kanju',        3),
  ('fizagat',      'Fizagat',      4),
  ('barikot',      'Barikot',      5),
  ('kabal',        'Kabal',        6),
  ('matta',        'Matta',        7),
  ('khwazakhela',  'Khwazakhela',  8),
  ('charbagh',     'Charbagh',     9),
  ('madyan',       'Madyan',       10),
  ('bahrain',      'Bahrain',      11),
  ('kalam',        'Kalam',        12),
  ('malam-jabba',  'Malam Jabba',  13)
on conflict (id) do update set name = excluded.name, sort_order = excluded.sort_order;

insert into public.subscription_plans
  (id, name, price_pkr, billing_cycle, badge, features, is_popular, sort_order)
values
  ('basic', 'Hunar Basic', 0, 'Free Forever', 'Pilot Free', array[
    'Verified badge after CNIC & skill audit',
    'Up to 15 quote submissions per month',
    'Standard search placement in Swat directory',
    'Direct customer calling & location map',
    '10% standard platform maintenance fee'
  ], false, 1),
  ('pro', 'Ustad Pro Partner', 1499, 'per month', 'Most Recommended', array[
    'Priority ranking in Mingora, Saidu Sharif & Kanju',
    'Unlimited quotation submissions on all leads',
    'Featured ''PRO'' badge on profile and search cards',
    'Reduced 5% platform fee on completed jobs',
    'AI instant diagnostic quote recommendations',
    'Weekly SMS alerts for high-value commercial jobs'
  ], true, 2),
  ('elite', 'Swat Guild Elite', 3499, 'per month', 'Master Workshops', array[
    'Top ''Promoted'' spotlight on Homepage & AI search',
    'Zero percent commission on first 20 jobs each month',
    'Dedicated corporate commercial hotel/hospital contracts',
    'University of Swat verified guild master certificate',
    'Dedicated phone account supervisor'
  ], false, 3)
on conflict (id) do update set
  name = excluded.name, price_pkr = excluded.price_pkr, billing_cycle = excluded.billing_cycle,
  badge = excluded.badge, features = excluded.features, is_popular = excluded.is_popular,
  sort_order = excluded.sort_order;
