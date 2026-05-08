-- =============================================================
-- INFLUENCER PLATFORM — COMPLETE SUPABASE SCHEMA
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- =============================================================

-- ─────────────────────────────────────────────────────────────
-- 1. USERS
--    Stores both creators/influencers and admin/staff accounts.
--    Mirrors Supabase auth.users via the id foreign key.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.users (
  id                  uuid primary key references auth.users(id) on delete cascade,
  email               text not null unique,
  name                text not null default '',
  phone               text not null default '',
  instagram_link      text not null default '',
  followers_count     integer not null default 0,
  niche               text not null default '',
  location            text not null default '',
  role                text not null default 'creator'
                        check (role in ('creator', 'influencer', 'staff', 'admin')),
  status              text not null default 'pending'
                        check (status in ('pending', 'approved', 'rejected')),
  phone_verified      boolean not null default false,
  email_verified      boolean not null default false,
  price_per_reel      numeric(10, 2) default null,
  profile_picture_url text default null,
  upi_link            text default null,
  bank_account_name   text default null,
  bank_account_number text default null,
  bank_ifsc_code      text default null,
  bank_name           text default null,
  rejection_reason    text default null,
  assigned_staff_id   uuid references public.users(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Auto-update updated_at on every row change
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_updated_at on public.users;
create trigger users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- 2. CAMPAIGNS
--    Campaigns created by admins. Creators browse and apply.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.campaigns (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  brand_name   text not null,
  deliverables text not null default '',
  requirements text not null default '',
  budget       numeric(12, 2) not null default 0,
  deadline     date not null,
  status       text not null default 'open'
                 check (status in ('open', 'closed')),
  created_by   uuid references public.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

drop trigger if exists campaigns_updated_at on public.campaigns;
create trigger campaigns_updated_at
  before update on public.campaigns
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- 3. APPLICATIONS
--    A creator's application to a campaign.
--    Tracks the full lifecycle from "applied" → "completed".
-- ─────────────────────────────────────────────────────────────
create table if not exists public.applications (
  id                  uuid primary key default gen_random_uuid(),
  campaign_id         uuid not null references public.campaigns(id) on delete cascade,
  creator_id          uuid not null references public.users(id) on delete cascade,
  status              text not null default 'applied'
                        check (status in (
                          'applied', 'active', 'submitted', 'resubmitted',
                          'approved', 'paid', 'completed', 'rejected'
                        )),
  -- Submission fields (filled when creator submits deliverables)
  post_link           text default null,
  caption             text default null,
  submission_images   text[] default null,
  -- Review fields (filled by admin/staff)
  review_feedback     text default null,
  -- Completion fields
  performance_data    text default null,
  success_metrics     text default null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- One application per creator per campaign
  unique (campaign_id, creator_id)
);

drop trigger if exists applications_updated_at on public.applications;
create trigger applications_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- 4. PAYMENTS
--    Payment record linked to an application.
--    Created when admin marks an approved application as paid.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.payments (
  id                    uuid primary key default gen_random_uuid(),
  application_id        uuid not null references public.applications(id) on delete cascade,
  amount                numeric(12, 2) not null default 0,
  payment_status        text not null default 'pending'
                          check (payment_status in ('pending', 'paid')),
  transaction_reference text default null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  -- Only one payment record per application
  unique (application_id)
);

drop trigger if exists payments_updated_at on public.payments;
create trigger payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- 5. STAFF ASSIGNMENTS
--    Admin-created work items assigned to staff members.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.staff_assignments (
  id          uuid primary key default gen_random_uuid(),
  staff_id    uuid not null references public.users(id) on delete cascade,
  assigned_by uuid references public.users(id) on delete set null,
  title       text not null,
  work_type   text not null
                check (work_type in ('creator_review', 'task_review', 'campaign_ops', 'payment_followup')),
  priority    text not null default 'medium'
                check (priority in ('low', 'medium', 'high', 'urgent')),
  status      text not null default 'open'
                check (status in ('open', 'completed', 'cancelled')),
  due_date    date default null,
  notes       text default null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists staff_assignments_updated_at on public.staff_assignments;
create trigger staff_assignments_updated_at
  before update on public.staff_assignments
  for each row execute function public.set_updated_at();

-- =============================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================

-- Enable RLS on all tables
alter table public.users        enable row level security;
alter table public.campaigns    enable row level security;
alter table public.applications enable row level security;
alter table public.payments     enable row level security;
alter table public.staff_assignments enable row level security;

-- ── USERS policies ──────────────────────────────────────────
-- Anyone authenticated can read their own row
create policy "Users can read own profile"
  on public.users for select
  using (auth.uid() = id);

-- Staff can read creators explicitly assigned to them.
create policy "Staff can read assigned creators"
  on public.users for select
  using (auth.uid() = assigned_staff_id);

-- Admins and staff can read all users (service role bypasses RLS anyway)
create policy "Admin/staff can read all users"
  on public.users for select
  using (
    exists (
      select 1 from public.users u
      where u.id = auth.uid()
        and u.role in ('admin', 'staff')
    )
  );

-- Users can update their own profile
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- ── CAMPAIGNS policies ──────────────────────────────────────
-- All authenticated users can view open campaigns
create policy "Authenticated users can view campaigns"
  on public.campaigns for select
  using (auth.uid() is not null);

-- Only admins can insert/update/delete campaigns (service role handles this)
create policy "Admins can manage campaigns"
  on public.campaigns for all
  using (
    exists (
      select 1 from public.users u
      where u.id = auth.uid()
        and u.role = 'admin'
    )
  );

-- ── APPLICATIONS policies ────────────────────────────────────
-- Creators can see their own applications
create policy "Creators can view own applications"
  on public.applications for select
  using (auth.uid() = creator_id);

-- Creators can insert applications (apply)
create policy "Creators can apply to campaigns"
  on public.applications for insert
  with check (auth.uid() = creator_id);

-- Creators can update their own applications (submit deliverables)
create policy "Creators can update own applications"
  on public.applications for update
  using (auth.uid() = creator_id);

-- Admins and staff can read all applications
create policy "Admin/staff can view all applications"
  on public.applications for select
  using (
    exists (
      select 1 from public.users u
      where u.id = auth.uid()
        and u.role in ('admin', 'staff')
    )
  );

-- ── PAYMENTS policies ────────────────────────────────────────
-- Creators can view payments for their own applications
create policy "Creators can view own payments"
  on public.payments for select
  using (
    exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.creator_id = auth.uid()
    )
  );

-- Admins can view all payments
create policy "Admin can view all payments"
  on public.payments for select
  using (
    exists (
      select 1 from public.users u
      where u.id = auth.uid()
        and u.role = 'admin'
    )
  );

-- ── STAFF ASSIGNMENTS policies ───────────────────────────────
-- Staff can read their own assigned work.
-- Admin uses service role in the app and bypasses RLS for assignment management.
create policy "Staff can view own assignments"
  on public.staff_assignments for select
  using (auth.uid() = staff_id);

-- =============================================================
-- INDEXES (for query performance)
-- =============================================================
create index if not exists idx_users_role_status       on public.users(role, status);
create index if not exists idx_users_assigned_staff    on public.users(assigned_staff_id, status);
create index if not exists idx_campaigns_status        on public.campaigns(status);
create index if not exists idx_applications_campaign   on public.applications(campaign_id);
create index if not exists idx_applications_creator    on public.applications(creator_id);
create index if not exists idx_applications_status     on public.applications(status);
create index if not exists idx_payments_application    on public.payments(application_id);
create index if not exists idx_staff_assignments_staff on public.staff_assignments(staff_id, status);
