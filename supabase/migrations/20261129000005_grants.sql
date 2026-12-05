-- ====================================================================
-- KaamSaathi — 0005 table privileges for the Data API roles
--
-- RLS (0003) decides WHICH rows a role sees, but a role also needs the
-- table-level privilege before RLS is even consulted. Older Supabase projects
-- granted these automatically on every new table in `public`; newer projects
-- can have "automatically expose new tables" switched off, in which case every
-- request fails with "permission denied for table …". Granting explicitly
-- makes the schema work the same on both. Safe to re-run.
-- ====================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Public read (rows still filtered by RLS: active categories/areas, approved
-- providers only).
grant select on
  public.categories,
  public.areas,
  public.subscription_plans,
  public.providers,
  public.provider_areas,
  public.reviews,
  public.category_provider_counts
to anon;

-- Logged-in users can read every table; RLS limits them to their own rows.
grant select on all tables in schema public to authenticated;

-- Writes that the admin policies in 0003 allow. Everything else is written
-- through the SECURITY DEFINER functions in 0002.
grant insert, update, delete on public.categories, public.areas, public.subscription_plans, public.provider_areas
  to authenticated;
grant update on public.profiles, public.providers to authenticated;
grant delete on public.reviews to authenticated;

-- The secret key (used only by supabase/seed/demo.ts) bypasses RLS but still
-- needs privileges.
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Make the API pick up the new tables immediately.
notify pgrst, 'reload schema';
