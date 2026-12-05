-- ====================================================================
-- KaamSaathi — 0003 row-level security
--
-- Model:
--   * Every table has RLS on. Reads are granted by the policies below.
--   * Marketplace writes go through the SECURITY DEFINER functions in 0002,
--     so there are no INSERT/UPDATE/DELETE policies for normal users on
--     jobs, quotes, bookings, reviews, verification or complaints.
--   * Admins (profiles.role = 'admin') can read everything and manage the
--     reference tables directly.
--   * The secret (service role) key bypasses RLS. It is used only by the
--     local seed script, never by the web app.
-- ====================================================================

alter table public.categories            enable row level security;
alter table public.areas                 enable row level security;
alter table public.subscription_plans    enable row level security;
alter table public.profiles              enable row level security;
alter table public.providers             enable row level security;
alter table public.provider_areas        enable row level security;
alter table public.jobs                  enable row level security;
alter table public.job_private           enable row level security;
alter table public.quotes                enable row level security;
alter table public.bookings              enable row level security;
alter table public.booking_events        enable row level security;
alter table public.reviews               enable row level security;
alter table public.verification_requests enable row level security;
alter table public.complaints            enable row level security;
alter table public.fraud_flags           enable row level security;

-- Belt and braces: anonymous visitors can never write, whatever the policies.
revoke insert, update, delete, truncate on all tables in schema public from anon;

-- --------------------------------------------------------------------
-- Reference data: public read, admin manage
-- --------------------------------------------------------------------
create policy "categories: anyone reads active" on public.categories
  for select to anon, authenticated using (is_active or (select public.is_admin()));
create policy "categories: admin manages" on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "areas: anyone reads active" on public.areas
  for select to anon, authenticated using (is_active or (select public.is_admin()));
create policy "areas: admin manages" on public.areas
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "plans: anyone reads" on public.subscription_plans
  for select to anon, authenticated using (true);
create policy "plans: admin manages" on public.subscription_plans
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- --------------------------------------------------------------------
-- Profiles: private. You see your own; admins see all. Names and phones a
-- counterpart needs are copied onto the booking instead.
-- --------------------------------------------------------------------
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
create policy "profiles: admin updates" on public.profiles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- --------------------------------------------------------------------
-- Providers: approved providers are public; you always see your own row.
-- Rating, verification and tier change only through 0002 functions.
-- --------------------------------------------------------------------
create policy "providers: public reads approved" on public.providers
  for select to anon, authenticated
  using (verification_status = 'approved' or id = (select auth.uid()) or (select public.is_admin()));
create policy "providers: admin updates" on public.providers
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "provider_areas: public reads" on public.provider_areas
  for select to anon, authenticated using (true);
create policy "provider_areas: admin manages" on public.provider_areas
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- --------------------------------------------------------------------
-- Jobs: the customer who posted it, matching approved providers (as a lead),
-- providers who already quoted, and admins.
-- --------------------------------------------------------------------
create policy "jobs: owner, matching provider, quoter, admin" on public.jobs
  for select to authenticated
  using (
    customer_id = (select auth.uid())
    or public.is_open_lead_for_me(id)
    or public.provider_has_quoted(id)
    or (select public.is_admin())
  );

create policy "job_private: owner or admin" on public.job_private
  for select to authenticated
  using (customer_id = (select auth.uid()) or (select public.is_admin()));

-- --------------------------------------------------------------------
-- Quotes: the quoting provider, the job's customer, admins.
-- --------------------------------------------------------------------
create policy "quotes: provider, job owner, admin" on public.quotes
  for select to authenticated
  using (
    provider_id = (select auth.uid())
    or public.is_job_owner(job_id)
    or (select public.is_admin())
  );

-- --------------------------------------------------------------------
-- Bookings and their timeline: the two parties and admins.
-- --------------------------------------------------------------------
create policy "bookings: participants or admin" on public.bookings
  for select to authenticated
  using (
    customer_id = (select auth.uid())
    or provider_id = (select auth.uid())
    or (select public.is_admin())
  );

create policy "booking_events: participants or admin" on public.booking_events
  for select to authenticated
  using (public.is_booking_participant(booking_id) or (select public.is_admin()));

-- --------------------------------------------------------------------
-- Reviews: public.
-- --------------------------------------------------------------------
create policy "reviews: public reads" on public.reviews
  for select to anon, authenticated using (true);
create policy "reviews: admin deletes" on public.reviews
  for delete to authenticated using ((select public.is_admin()));

-- --------------------------------------------------------------------
-- Verification: the provider and admins. Full CNIC numbers live here only.
-- --------------------------------------------------------------------
create policy "verification: own or admin" on public.verification_requests
  for select to authenticated
  using (provider_id = (select auth.uid()) or (select public.is_admin()));

-- --------------------------------------------------------------------
-- Complaints: the two parties and admins.
-- --------------------------------------------------------------------
create policy "complaints: parties or admin" on public.complaints
  for select to authenticated
  using (
    customer_id = (select auth.uid())
    or provider_id = (select auth.uid())
    or (select public.is_admin())
  );

-- --------------------------------------------------------------------
-- Fraud flags: admins only.
-- --------------------------------------------------------------------
create policy "fraud_flags: admin only" on public.fraud_flags
  for select to authenticated using ((select public.is_admin()));
