-- ====================================================================
-- KaamSaathi — 0001 schema
-- Tables, enums, indexes and updated_at triggers.
-- RLS policies live in 0003; functions/RPCs in 0002; reference data in 0004.
-- ====================================================================

create extension if not exists pgcrypto with schema extensions;

-- --------------------------------------------------------------------
-- Enums
-- --------------------------------------------------------------------
create type public.user_role as enum ('customer', 'provider', 'admin');
create type public.verification_status as enum ('pending', 'approved', 'rejected');
create type public.job_status as enum (
  'requested', 'quoted', 'accepted', 'on_the_way', 'in_progress', 'completed', 'cancelled'
);
create type public.quote_status as enum ('pending', 'accepted', 'rejected');
create type public.urgency_level as enum ('low', 'medium', 'high', 'emergency');
create type public.subscription_tier as enum ('basic', 'pro', 'elite');
create type public.complaint_status as enum ('pending', 'under_review', 'resolved');
create type public.fraud_severity as enum ('low', 'medium', 'high');
create type public.fraud_status as enum ('investigating', 'reviewed', 'blocked');

-- --------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- --------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- --------------------------------------------------------------------
-- Reference data: categories, areas, subscription plans
-- --------------------------------------------------------------------
create table public.categories (
  id             text primary key check (id ~ '^[a-z0-9-]+$'),
  name           text not null,
  name_urdu      text not null default '',
  name_pashto    text not null default '',
  icon           text not null default 'Wrench',
  description    text not null default '',
  popular_tasks  text[] not null default '{}',
  base_price_pkr integer not null default 500 check (base_price_pkr >= 0),
  sort_order     integer not null default 0,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now()
);

create table public.areas (
  id         text primary key check (id ~ '^[a-z0-9-]+$'),
  name       text not null unique,
  district   text not null default 'Swat',
  sort_order integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.subscription_plans (
  id            public.subscription_tier primary key,
  name          text not null,
  price_pkr     integer not null default 0 check (price_pkr >= 0),
  billing_cycle text not null,
  badge         text not null default '',
  features      text[] not null default '{}',
  is_popular    boolean not null default false,
  sort_order    integer not null default 0
);

-- --------------------------------------------------------------------
-- People: profiles (1:1 with auth.users) and providers (1:1 with profiles)
-- --------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  role       public.user_role not null default 'customer',
  full_name  text not null default '',
  phone      text not null default '',
  area_id    text references public.areas (id) on delete set null,
  address    text,
  avatar_url text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.providers (
  id                  uuid primary key references public.profiles (id) on delete cascade,
  display_name        text not null,
  business_name       text not null,
  category_id         text not null references public.categories (id),
  skills              text[] not null default '{}',
  experience_years    integer not null default 0 check (experience_years >= 0),
  hourly_rate         integer not null default 500 check (hourly_rate >= 0),
  bio                 text not null default '',
  avatar_url          text,
  -- Only a masked CNIC is ever stored here (public table). The full number
  -- lives in verification_requests, readable by the provider and admins only.
  cnic_masked         text,
  verification_status public.verification_status not null default 'pending',
  verified_at         timestamptz,
  rating              numeric(2, 1) not null default 0 check (rating between 0 and 5),
  review_count        integer not null default 0 check (review_count >= 0),
  completed_jobs      integer not null default 0 check (completed_jobs >= 0),
  is_available        boolean not null default true,
  is_promoted         boolean not null default false,
  subscription_tier   public.subscription_tier not null default 'basic',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table public.provider_areas (
  provider_id uuid not null references public.providers (id) on delete cascade,
  area_id     text not null references public.areas (id) on delete cascade,
  primary key (provider_id, area_id)
);

-- --------------------------------------------------------------------
-- Marketplace flow: jobs -> quotes -> bookings -> booking_events -> reviews
-- --------------------------------------------------------------------
create table public.jobs (
  id                    uuid primary key default gen_random_uuid(),
  customer_id           uuid not null references public.profiles (id) on delete cascade,
  customer_name         text not null default '',
  category_id           text not null references public.categories (id),
  area_id               text not null references public.areas (id),
  -- Set when a customer books one provider directly from their profile.
  requested_provider_id uuid references public.providers (id) on delete set null,
  title                 text not null check (char_length(title) between 3 and 140),
  description           text not null check (char_length(description) between 1 and 4000),
  urgency               public.urgency_level not null default 'medium',
  preferred_date        date,
  preferred_time_slot   text,
  status                public.job_status not null default 'requested',
  ai_parsed             jsonb,
  created_at            timestamptz not null default now()
);

-- Contact details are kept out of `jobs` so providers browsing leads never see
-- a customer's street address or phone. They are copied onto the booking only
-- once the customer accepts a quote.
create table public.job_private (
  job_id        uuid primary key references public.jobs (id) on delete cascade,
  customer_id   uuid not null references public.profiles (id) on delete cascade,
  address       text not null default '',
  contact_phone text not null default ''
);

create table public.quotes (
  id             uuid primary key default gen_random_uuid(),
  job_id         uuid not null references public.jobs (id) on delete cascade,
  provider_id    uuid not null references public.providers (id) on delete cascade,
  estimated_cost integer not null check (estimated_cost > 0),
  duration       text not null,
  breakdown      jsonb not null default '[]' check (jsonb_typeof(breakdown) = 'array'),
  note           text not null default '',
  status         public.quote_status not null default 'pending',
  created_at     timestamptz not null default now(),
  unique (job_id, provider_id)
);

create table public.bookings (
  id               uuid primary key default gen_random_uuid(),
  job_id           uuid not null unique references public.jobs (id) on delete cascade,
  quote_id         uuid not null unique references public.quotes (id) on delete restrict,
  customer_id      uuid not null references public.profiles (id) on delete restrict,
  provider_id      uuid not null references public.providers (id) on delete restrict,
  category_id      text not null references public.categories (id),
  -- Contact snapshot shared between the two parties of this booking only.
  customer_name    text not null default '',
  customer_phone   text not null default '',
  customer_address text not null default '',
  provider_name    text not null default '',
  provider_phone   text not null default '',
  total_amount     integer not null check (total_amount >= 0),
  payment_method   text not null default 'Cash on Completion',
  status           public.job_status not null default 'accepted',
  scheduled_date   date,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.booking_events (
  id         bigint generated always as identity primary key,
  booking_id uuid not null references public.bookings (id) on delete cascade,
  status     public.job_status not null,
  note       text not null default '',
  actor_id   uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id            uuid primary key default gen_random_uuid(),
  booking_id    uuid not null unique references public.bookings (id) on delete cascade,
  provider_id   uuid not null references public.providers (id) on delete cascade,
  customer_id   uuid not null references public.profiles (id) on delete cascade,
  customer_name text not null default '',
  rating        smallint not null check (rating between 1 and 5),
  comment       text not null check (char_length(comment) between 1 and 2000),
  created_at    timestamptz not null default now()
);

-- --------------------------------------------------------------------
-- Trust & safety: verification, complaints, fraud flags
-- --------------------------------------------------------------------
create table public.verification_requests (
  id               uuid primary key default gen_random_uuid(),
  provider_id      uuid not null references public.providers (id) on delete cascade,
  cnic_number      text not null check (cnic_number ~ '^[0-9]{5}-[0-9]{7}-[0-9]$'),
  cnic_front_path  text,
  cnic_back_path   text,
  skill_proof_path text,
  status           public.verification_status not null default 'pending',
  submitted_at     timestamptz not null default now(),
  reviewed_at      timestamptz,
  reviewed_by      uuid references public.profiles (id) on delete set null,
  admin_notes      text
);

create table public.complaints (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  provider_id uuid not null references public.providers (id) on delete cascade,
  subject     text not null check (char_length(subject) between 3 and 200),
  description text not null check (char_length(description) between 1 and 4000),
  status      public.complaint_status not null default 'pending',
  admin_notes text,
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.fraud_flags (
  id          uuid primary key default gen_random_uuid(),
  provider_id uuid references public.providers (id) on delete set null,
  severity    public.fraud_severity not null,
  flag_type   text not null,
  description text not null,
  status      public.fraud_status not null default 'investigating',
  flagged_at  timestamptz not null default now()
);

-- --------------------------------------------------------------------
-- Indexes (foreign keys and the hot filters used by leads/search)
-- --------------------------------------------------------------------
create index profiles_area_idx            on public.profiles (area_id);
create index providers_category_idx       on public.providers (category_id, verification_status);
create index provider_areas_area_idx      on public.provider_areas (area_id);
create index jobs_customer_idx            on public.jobs (customer_id, created_at desc);
create index jobs_lead_idx                on public.jobs (category_id, area_id, status);
create index jobs_requested_provider_idx  on public.jobs (requested_provider_id);
create index job_private_customer_idx     on public.job_private (customer_id);
create index quotes_provider_idx          on public.quotes (provider_id);
create index bookings_customer_idx        on public.bookings (customer_id, created_at desc);
create index bookings_provider_idx        on public.bookings (provider_id, created_at desc);
create index booking_events_booking_idx   on public.booking_events (booking_id, created_at);
create index reviews_provider_idx         on public.reviews (provider_id, created_at desc);
create index reviews_customer_idx         on public.reviews (customer_id);
create index verification_provider_idx    on public.verification_requests (provider_id, submitted_at desc);
create index verification_reviewer_idx    on public.verification_requests (reviewed_by);
create index complaints_booking_idx       on public.complaints (booking_id);
create index complaints_customer_idx      on public.complaints (customer_id);
create index complaints_provider_idx      on public.complaints (provider_id);
create index fraud_flags_provider_idx     on public.fraud_flags (provider_id);
create index booking_events_actor_idx     on public.booking_events (actor_id);
create index bookings_category_idx        on public.bookings (category_id);
create index jobs_area_idx                on public.jobs (area_id);

-- --------------------------------------------------------------------
-- updated_at triggers
-- --------------------------------------------------------------------
create trigger profiles_updated_at  before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger providers_updated_at before update on public.providers
  for each row execute function public.set_updated_at();
create trigger bookings_updated_at  before update on public.bookings
  for each row execute function public.set_updated_at();
