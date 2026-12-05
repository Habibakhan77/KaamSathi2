-- ====================================================================
-- KaamSaathi — 0002 functions
-- Helper checks used by RLS, the sign-up trigger, and the RPCs that perform
-- every write in the marketplace flow. Clients have no direct INSERT/UPDATE
-- rights on marketplace tables (see 0003); they call these functions instead,
-- so each rule (who may quote, who may accept, which status moves are legal)
-- is enforced in one place.
--
-- All functions use `set search_path = ''` and fully qualified names.
-- ====================================================================

-- --------------------------------------------------------------------
-- Helpers (SECURITY DEFINER so policies can call them without recursion)
-- --------------------------------------------------------------------
create or replace function public.current_user_role()
returns public.user_role
language sql stable security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = auth.uid() and p.is_active
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce(public.current_user_role() = 'admin', false)
$$;

create or replace function public.is_job_owner(p_job_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.jobs j where j.id = p_job_id and j.customer_id = auth.uid())
$$;

create or replace function public.provider_has_quoted(p_job_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.quotes q where q.job_id = p_job_id and q.provider_id = auth.uid())
$$;

create or replace function public.is_booking_participant(p_booking_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.bookings b
    where b.id = p_booking_id and (b.customer_id = auth.uid() or b.provider_id = auth.uid())
  )
$$;

-- True when the job is an open lead for the calling provider: approved
-- provider, same trade, serves the job's area (or was booked directly).
create or replace function public.is_open_lead_for_me(p_job_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.jobs j
    join public.providers p on p.id = auth.uid()
    join public.profiles pr on pr.id = p.id and pr.is_active
    where j.id = p_job_id
      and j.status in ('requested', 'quoted')
      and p.verification_status = 'approved'
      and (
        j.requested_provider_id = p.id
        or (
          j.requested_provider_id is null
          and j.category_id = p.category_id
          and exists (select 1 from public.provider_areas pa where pa.provider_id = p.id and pa.area_id = j.area_id)
        )
      )
  )
$$;

-- --------------------------------------------------------------------
-- Sign-up: create the profile (and provider row) from auth metadata.
-- The role can only be 'customer' or 'provider' here; admins are promoted
-- manually (see README) so nobody can sign themselves up as admin.
-- --------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  meta     jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_role   public.user_role := case when meta ->> 'role' = 'provider' then 'provider' else 'customer' end;
  v_name   text := coalesce(nullif(trim(meta ->> 'full_name'), ''), split_part(new.email, '@', 1));
  v_area   text;
  v_cat    text;
begin
  select a.id into v_area
  from public.areas a
  where a.id = meta ->> 'area_id' or lower(a.name) = lower(coalesce(meta ->> 'city', ''))
  limit 1;

  insert into public.profiles (id, email, role, full_name, phone, area_id)
  values (new.id, coalesce(new.email, ''), v_role, v_name, coalesce(meta ->> 'phone', ''), v_area);

  if v_role = 'provider' then
    select c.id into v_cat from public.categories c where c.id = meta ->> 'category_id';
    if v_cat is null then
      select c.id into v_cat from public.categories c where c.is_active order by c.sort_order limit 1;
    end if;

    insert into public.providers (id, display_name, business_name, category_id)
    values (
      new.id,
      v_name,
      coalesce(nullif(trim(meta ->> 'business_name'), ''), v_name || '''s Services'),
      v_cat
    );

    if v_area is not null then
      insert into public.provider_areas (provider_id, area_id) values (new.id, v_area);
    end if;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- --------------------------------------------------------------------
-- Customer: post a job
-- --------------------------------------------------------------------
create or replace function public.create_job(
  p_category_id           text,
  p_area_id               text,
  p_title                 text,
  p_description           text,
  p_urgency               public.urgency_level,
  p_preferred_date        date,
  p_preferred_time_slot   text,
  p_address               text,
  p_contact_phone         text,
  p_requested_provider_id uuid default null,
  p_ai_parsed             jsonb default null
)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_name text;
  v_id   uuid;
begin
  if v_uid is null then
    raise exception 'Please log in to post a job.' using errcode = '28000';
  end if;
  if public.current_user_role() is distinct from 'customer' then
    raise exception 'Only customer accounts can post jobs.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.categories where id = p_category_id and is_active) then
    raise exception 'Unknown service category.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.areas where id = p_area_id and is_active) then
    raise exception 'Unknown area.' using errcode = '22023';
  end if;
  if p_requested_provider_id is not null and not exists (
    select 1 from public.providers where id = p_requested_provider_id and verification_status = 'approved'
  ) then
    raise exception 'This provider is not available for booking.' using errcode = '22023';
  end if;

  select full_name into v_name from public.profiles where id = v_uid;

  insert into public.jobs (
    customer_id, customer_name, category_id, area_id, requested_provider_id,
    title, description, urgency, preferred_date, preferred_time_slot, ai_parsed
  ) values (
    v_uid, coalesce(v_name, ''), p_category_id, p_area_id, p_requested_provider_id,
    trim(p_title), trim(p_description), coalesce(p_urgency, 'medium'),
    p_preferred_date, p_preferred_time_slot, p_ai_parsed
  )
  returning id into v_id;

  insert into public.job_private (job_id, customer_id, address, contact_phone)
  values (v_id, v_uid, coalesce(trim(p_address), ''), coalesce(trim(p_contact_phone), ''));

  return v_id;
end;
$$;

-- --------------------------------------------------------------------
-- Provider: submit (or revise) a quote. The total is computed here from the
-- breakdown so the client cannot send a total that disagrees with its lines.
-- --------------------------------------------------------------------
create or replace function public.submit_quote(
  p_job_id    uuid,
  p_duration  text,
  p_breakdown jsonb,
  p_note      text
)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_total integer;
  v_id    uuid;
begin
  if v_uid is null then
    raise exception 'Please log in to send a quote.' using errcode = '28000';
  end if;
  if not public.is_open_lead_for_me(p_job_id) then
    raise exception 'This job is not open for your quotes.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_breakdown) <> 'array'
     or jsonb_array_length(p_breakdown) = 0
     or jsonb_array_length(p_breakdown) > 20 then
    raise exception 'Add between 1 and 20 cost lines.' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_breakdown) e
    where coalesce(trim(e ->> 'item'), '') = ''
       or (e ->> 'cost') !~ '^[0-9]+(\.[0-9]+)?$'
  ) then
    raise exception 'Every cost line needs a description and a non-negative amount.' using errcode = '22023';
  end if;

  select round(sum((e ->> 'cost')::numeric))::integer into v_total
  from jsonb_array_elements(p_breakdown) e;

  if v_total is null or v_total <= 0 then
    raise exception 'The quote total must be more than zero.' using errcode = '22023';
  end if;

  insert into public.quotes (job_id, provider_id, estimated_cost, duration, breakdown, note)
  values (p_job_id, v_uid, v_total, trim(p_duration), p_breakdown, coalesce(trim(p_note), ''))
  on conflict (job_id, provider_id) do update
    set estimated_cost = excluded.estimated_cost,
        duration       = excluded.duration,
        breakdown      = excluded.breakdown,
        note           = excluded.note,
        created_at     = now()
    where public.quotes.status = 'pending'
  returning id into v_id;

  if v_id is null then
    raise exception 'Your quote on this job can no longer be changed.' using errcode = '42501';
  end if;

  update public.jobs set status = 'quoted' where id = p_job_id and status = 'requested';
  return v_id;
end;
$$;

-- --------------------------------------------------------------------
-- Customer: accept a quote -> booking (atomic)
-- --------------------------------------------------------------------
create or replace function public.accept_quote(p_quote_id uuid)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_quote   public.quotes%rowtype;
  v_job     public.jobs%rowtype;
  v_private public.job_private%rowtype;
  v_prov    public.providers%rowtype;
  v_phone   text;
  v_booking uuid;
begin
  select * into v_quote from public.quotes where id = p_quote_id for update;
  if not found then
    raise exception 'Quote not found.' using errcode = 'P0002';
  end if;

  select * into v_job from public.jobs where id = v_quote.job_id for update;
  if v_job.customer_id is distinct from v_uid then
    raise exception 'You can only accept quotes on your own jobs.' using errcode = '42501';
  end if;
  if v_job.status not in ('requested', 'quoted') or v_quote.status <> 'pending' then
    raise exception 'This quote is no longer available.' using errcode = '22023';
  end if;

  select * into v_private from public.job_private where job_id = v_job.id;
  select * into v_prov from public.providers where id = v_quote.provider_id;
  select phone into v_phone from public.profiles where id = v_quote.provider_id;

  insert into public.bookings (
    job_id, quote_id, customer_id, provider_id, category_id,
    customer_name, customer_phone, customer_address,
    provider_name, provider_phone, total_amount, scheduled_date
  ) values (
    v_job.id, v_quote.id, v_job.customer_id, v_quote.provider_id, v_job.category_id,
    v_job.customer_name, coalesce(v_private.contact_phone, ''), coalesce(v_private.address, ''),
    v_prov.display_name, coalesce(v_phone, ''), v_quote.estimated_cost,
    coalesce(v_job.preferred_date, current_date)
  )
  returning id into v_booking;

  insert into public.booking_events (booking_id, status, note, actor_id, created_at) values
    (v_booking, 'requested', 'Customer posted the job request', v_job.customer_id, v_job.created_at),
    (v_booking, 'quoted', v_prov.display_name || ' sent a quote of PKR ' || v_quote.estimated_cost, v_quote.provider_id, v_quote.created_at),
    (v_booking, 'accepted', v_job.customer_name || ' accepted the quote', v_uid, now());

  update public.quotes set status = 'accepted' where id = v_quote.id;
  update public.quotes set status = 'rejected' where job_id = v_job.id and id <> v_quote.id and status = 'pending';
  update public.jobs set status = 'accepted' where id = v_job.id;

  return v_booking;
end;
$$;

-- --------------------------------------------------------------------
-- Booking status updates.
--   provider: moves forward through on_the_way -> in_progress -> completed
--   customer: may cancel before work starts
--   admin:    any status
-- --------------------------------------------------------------------
create or replace function public.update_booking_status(
  p_booking_id uuid,
  p_status     public.job_status,
  p_note       text default null
)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_booking public.bookings%rowtype;
  v_order   constant public.job_status[] := array[
    'requested', 'quoted', 'accepted', 'on_the_way', 'in_progress', 'completed'
  ]::public.job_status[];
  v_from    integer;
  v_to      integer;
begin
  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'Booking not found.' using errcode = 'P0002';
  end if;
  if v_booking.status in ('completed', 'cancelled') then
    raise exception 'This booking is already closed.' using errcode = '22023';
  end if;

  if public.is_admin() then
    null; -- admins may set any status
  elsif v_uid = v_booking.provider_id then
    v_from := array_position(v_order, v_booking.status);
    v_to   := array_position(v_order, p_status);
    if p_status not in ('on_the_way', 'in_progress', 'completed') or v_to is null or v_to <= v_from then
      raise exception 'That status change is not allowed.' using errcode = '22023';
    end if;
  elsif v_uid = v_booking.customer_id then
    if p_status <> 'cancelled' or v_booking.status not in ('accepted', 'on_the_way') then
      raise exception 'You can only cancel before work has started.' using errcode = '22023';
    end if;
  else
    raise exception 'You are not part of this booking.' using errcode = '42501';
  end if;

  update public.bookings set status = p_status where id = p_booking_id;
  update public.jobs set status = p_status where id = v_booking.job_id;

  insert into public.booking_events (booking_id, status, note, actor_id)
  values (
    p_booking_id, p_status,
    coalesce(nullif(trim(p_note), ''), 'Status updated to ' || replace(p_status::text, '_', ' ')),
    v_uid
  );

  if p_status = 'completed' then
    update public.providers set completed_jobs = completed_jobs + 1 where id = v_booking.provider_id;
  end if;
end;
$$;

-- --------------------------------------------------------------------
-- Reviews: one per completed booking, by its customer. Keeps the provider's
-- rating and review_count in sync with the reviews table.
-- --------------------------------------------------------------------
create or replace function public.refresh_provider_rating(p_provider_id uuid)
returns void
language sql security definer
set search_path = ''
as $$
  update public.providers p
  set rating       = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.provider_id = p.id), 0),
      review_count = (select count(*) from public.reviews r where r.provider_id = p.id)
  where p.id = p_provider_id
$$;

create or replace function public.submit_review(
  p_booking_id uuid,
  p_rating     integer,
  p_comment    text
)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_booking public.bookings%rowtype;
  v_id      uuid;
begin
  select * into v_booking from public.bookings where id = p_booking_id;
  if not found or v_booking.customer_id is distinct from v_uid then
    raise exception 'You can only review your own bookings.' using errcode = '42501';
  end if;
  if v_booking.status <> 'completed' then
    raise exception 'You can review a provider once the job is completed.' using errcode = '22023';
  end if;
  if p_rating not between 1 and 5 then
    raise exception 'Rating must be between 1 and 5.' using errcode = '22023';
  end if;
  if exists (select 1 from public.reviews where booking_id = p_booking_id) then
    raise exception 'You have already reviewed this booking.' using errcode = '23505';
  end if;

  insert into public.reviews (booking_id, provider_id, customer_id, customer_name, rating, comment)
  values (p_booking_id, v_booking.provider_id, v_uid, v_booking.customer_name, p_rating, trim(p_comment))
  returning id into v_id;

  perform public.refresh_provider_rating(v_booking.provider_id);
  return v_id;
end;
$$;

-- --------------------------------------------------------------------
-- Complaints
-- --------------------------------------------------------------------
create or replace function public.file_complaint(
  p_booking_id  uuid,
  p_subject     text,
  p_description text
)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_booking public.bookings%rowtype;
  v_id      uuid;
begin
  select * into v_booking from public.bookings where id = p_booking_id;
  if not found or v_booking.customer_id is distinct from auth.uid() then
    raise exception 'You can only report issues on your own bookings.' using errcode = '42501';
  end if;

  insert into public.complaints (booking_id, customer_id, provider_id, subject, description)
  values (p_booking_id, v_booking.customer_id, v_booking.provider_id, trim(p_subject), trim(p_description))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.resolve_complaint(p_complaint_id uuid, p_admin_notes text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  update public.complaints
  set status = 'resolved', admin_notes = trim(p_admin_notes), resolved_at = now()
  where id = p_complaint_id;
end;
$$;

-- --------------------------------------------------------------------
-- Provider verification
-- --------------------------------------------------------------------
create or replace function public.submit_verification(
  p_cnic_number      text,
  p_cnic_front_path  text default null,
  p_cnic_back_path   text default null,
  p_skill_proof_path text default null
)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id  uuid;
begin
  if not exists (select 1 from public.providers where id = v_uid) then
    raise exception 'Only provider accounts can submit verification.' using errcode = '42501';
  end if;
  if p_cnic_number !~ '^[0-9]{5}-[0-9]{7}-[0-9]$' then
    raise exception 'Enter the CNIC as 12345-1234567-1.' using errcode = '22023';
  end if;

  insert into public.verification_requests (provider_id, cnic_number, cnic_front_path, cnic_back_path, skill_proof_path)
  values (v_uid, p_cnic_number, p_cnic_front_path, p_cnic_back_path, p_skill_proof_path)
  returning id into v_id;

  -- Fraud engine: the same CNIC under a different provider account.
  if exists (
    select 1 from public.verification_requests v
    where v.cnic_number = p_cnic_number and v.provider_id <> v_uid
  ) then
    insert into public.fraud_flags (provider_id, severity, flag_type, description)
    values (
      v_uid, 'high', 'duplicate_cnic',
      'CNIC ' || left(p_cnic_number, 5) || '-*******-' || right(p_cnic_number, 1)
        || ' was already submitted by another provider account.'
    );
  end if;

  return v_id;
end;
$$;

create or replace function public.review_verification(
  p_request_id  uuid,
  p_status      public.verification_status,
  p_admin_notes text default null
)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_req public.verification_requests%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  if p_status not in ('approved', 'rejected') then
    raise exception 'Choose approve or reject.' using errcode = '22023';
  end if;

  select * into v_req from public.verification_requests where id = p_request_id for update;
  if not found then
    raise exception 'Verification request not found.' using errcode = 'P0002';
  end if;

  update public.verification_requests
  set status = p_status, admin_notes = nullif(trim(p_admin_notes), ''),
      reviewed_at = now(), reviewed_by = auth.uid()
  where id = p_request_id;

  update public.providers
  set verification_status = p_status,
      verified_at = case when p_status = 'approved' then now() else null end,
      cnic_masked = case when p_status = 'approved'
                         then left(v_req.cnic_number, 5) || '-*******-' || right(v_req.cnic_number, 1)
                         else cnic_masked end
  where id = v_req.provider_id;
end;
$$;

-- --------------------------------------------------------------------
-- Provider subscription (no payment yet: records the chosen tier)
-- --------------------------------------------------------------------
create or replace function public.set_subscription_tier(p_tier public.subscription_tier)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.providers set subscription_tier = p_tier where id = auth.uid();
  if not found then
    raise exception 'Only provider accounts have a subscription.' using errcode = '42501';
  end if;
end;
$$;

-- --------------------------------------------------------------------
-- Admin: fraud flags. Blocking also suspends the provider and hides them
-- from search.
-- --------------------------------------------------------------------
create or replace function public.set_fraud_flag_status(p_flag_id uuid, p_status public.fraud_status)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_provider uuid;
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;

  update public.fraud_flags set status = p_status where id = p_flag_id
  returning provider_id into v_provider;

  if p_status = 'blocked' and v_provider is not null then
    update public.profiles  set is_active = false where id = v_provider;
    update public.providers set verification_status = 'rejected', is_available = false where id = v_provider;
  end if;
end;
$$;

-- --------------------------------------------------------------------
-- Counts shown on the site. security_invoker = true means the caller's RLS
-- applies, so anonymous visitors only ever count approved providers.
-- --------------------------------------------------------------------
create view public.category_provider_counts
with (security_invoker = true) as
select
  c.id as category_id,
  count(p.id) filter (where p.verification_status = 'approved')::integer as verified_count
from public.categories c
left join public.providers p on p.category_id = c.id
group by c.id;

-- --------------------------------------------------------------------
-- Execute privileges: helpers are callable by everyone (policies use them,
-- and they only ever answer about the caller); write RPCs need a login;
-- internal functions are not callable from the API at all.
-- --------------------------------------------------------------------
revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function
  public.current_user_role(),
  public.is_admin(),
  public.is_job_owner(uuid),
  public.provider_has_quoted(uuid),
  public.is_booking_participant(uuid),
  public.is_open_lead_for_me(uuid)
to anon, authenticated;

grant execute on function
  public.create_job(text, text, text, text, public.urgency_level, date, text, text, text, uuid, jsonb),
  public.submit_quote(uuid, text, jsonb, text),
  public.accept_quote(uuid),
  public.update_booking_status(uuid, public.job_status, text),
  public.submit_review(uuid, integer, text),
  public.file_complaint(uuid, text, text),
  public.resolve_complaint(uuid, text),
  public.submit_verification(text, text, text, text),
  public.review_verification(uuid, public.verification_status, text),
  public.set_subscription_tier(public.subscription_tier),
  public.set_fraud_flag_status(uuid, public.fraud_status)
to authenticated;

-- Future functions are not executable by API roles unless granted explicitly.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
