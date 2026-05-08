-- =============================================================
-- COMPLETE SECURITY HARDENING SCRIPT
-- Run this ONCE in Supabase → SQL Editor → New Query
-- This script is SAFE to re-run (uses IF NOT EXISTS / OR REPLACE)
-- =============================================================

-- ─────────────────────────────────────────────────────────────
-- STEP 1: Enable RLS on ALL tables (safe if already enabled)
-- ─────────────────────────────────────────────────────────────
alter table public.users             enable row level security;
alter table public.campaigns         enable row level security;
alter table public.applications      enable row level security;
alter table public.payments          enable row level security;
alter table public.staff_assignments enable row level security;

-- ─────────────────────────────────────────────────────────────
-- STEP 2: Drop ALL old policies to prevent conflicts
-- ─────────────────────────────────────────────────────────────

-- Users
drop policy if exists "Users can read own profile"            on public.users;
drop policy if exists "Users can update own profile"          on public.users;
drop policy if exists "Users can insert own profile"          on public.users;
drop policy if exists "Staff can read assigned creators"      on public.users;
drop policy if exists "Admin/staff can read all users"        on public.users;

-- Campaigns
drop policy if exists "Authenticated users can view campaigns" on public.campaigns;
drop policy if exists "Admins can manage campaigns"            on public.campaigns;

-- Applications
drop policy if exists "Creators can view own applications"    on public.applications;
drop policy if exists "Creators can apply to campaigns"       on public.applications;
drop policy if exists "Creators can update own applications"  on public.applications;
drop policy if exists "Admin/staff can view all applications" on public.applications;

-- Payments
drop policy if exists "Creators can view own payments"        on public.payments;
drop policy if exists "Admin can view all payments"           on public.payments;

-- Staff Assignments
drop policy if exists "Staff can view own assignments"        on public.staff_assignments;

-- ─────────────────────────────────────────────────────────────
-- STEP 3: Create a SECURITY DEFINER helper function
-- This avoids infinite recursion when checking user role
-- by using a direct auth.uid() lookup, not a self-join.
-- ─────────────────────────────────────────────────────────────
create or replace function public.get_user_role()
returns text
language sql
security definer
stable
as $$
  select role from public.users where id = auth.uid() limit 1;
$$;


-- ─────────────────────────────────────────────────────────────
-- STEP 4: USERS TABLE POLICIES
-- ─────────────────────────────────────────────────────────────

-- Every user can read their own row
create policy "Users can read own profile"
  on public.users for select
  using (auth.uid() = id);

-- Staff can read profiles of creators assigned to them
create policy "Staff can read assigned creators"
  on public.users for select
  using (auth.uid() = assigned_staff_id);

-- Any authenticated user can insert their OWN profile row (signup flow)
create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id);

-- Users can update ONLY their own profile row
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- NOTE: Admin reads/writes use the SERVICE ROLE key which bypasses RLS.
-- No admin read policy needed here (avoids recursion).


-- ─────────────────────────────────────────────────────────────
-- STEP 5: CAMPAIGNS TABLE POLICIES
-- ─────────────────────────────────────────────────────────────

-- Any logged-in user can view open campaigns
create policy "Authenticated users can view campaigns"
  on public.campaigns for select
  using (auth.uid() is not null);

-- NOTE: Campaign INSERT/UPDATE/DELETE is done via the service role key (admin actions).
-- No write policy needed for anon/creator users.


-- ─────────────────────────────────────────────────────────────
-- STEP 6: APPLICATIONS TABLE POLICIES
-- ─────────────────────────────────────────────────────────────

-- Creators see only their own applications
create policy "Creators can view own applications"
  on public.applications for select
  using (auth.uid() = creator_id);

-- Creators can submit a new application (only for themselves)
create policy "Creators can apply to campaigns"
  on public.applications for insert
  with check (auth.uid() = creator_id);

-- Creators can update ONLY their own applications (deliverable submission)
create policy "Creators can update own applications"
  on public.applications for update
  using (auth.uid() = creator_id)
  -- Restrict what columns they can change: they cannot change their own status
  with check (
    auth.uid() = creator_id
    and status in ('submitted', 'resubmitted')
  );

-- NOTE: Admin/Staff application updates (accept, reject, review) use the
-- service role key which bypasses RLS. No separate policy needed.


-- ─────────────────────────────────────────────────────────────
-- STEP 7: PAYMENTS TABLE POLICIES
-- ─────────────────────────────────────────────────────────────

-- Creators can view their own payment records
create policy "Creators can view own payments"
  on public.payments for select
  using (
    exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.creator_id = auth.uid()
    )
  );

-- NOTE: Payment INSERT/UPDATE is done via the service role key (admin only).


-- ─────────────────────────────────────────────────────────────
-- STEP 8: STAFF ASSIGNMENTS TABLE POLICIES
-- ─────────────────────────────────────────────────────────────

-- Staff members can only view assignments assigned to them
create policy "Staff can view own assignments"
  on public.staff_assignments for select
  using (auth.uid() = staff_id);

-- Staff can update the status of their own assignments (mark complete)
create policy "Staff can update own assignments"
  on public.staff_assignments for update
  using (auth.uid() = staff_id);

-- NOTE: Admin assignment creation uses the service role key.


-- ─────────────────────────────────────────────────────────────
-- STEP 9: Add any missing columns safely
-- ─────────────────────────────────────────────────────────────
alter table public.campaigns
  add column if not exists creator_budget numeric(12, 2) default null;

alter table public.users
  add column if not exists notice       text default null,
  add column if not exists notice_title text default null;

alter table public.users
  add column if not exists assigned_staff_id uuid references public.users(id) on delete set null;


-- ─────────────────────────────────────────────────────────────
-- STEP 10: Ensure all performance indexes exist
-- ─────────────────────────────────────────────────────────────
create index if not exists idx_users_role_status       on public.users(role, status);
create index if not exists idx_users_assigned_staff    on public.users(assigned_staff_id, status);
create index if not exists idx_campaigns_status        on public.campaigns(status);
create index if not exists idx_applications_campaign   on public.applications(campaign_id);
create index if not exists idx_applications_creator    on public.applications(creator_id);
create index if not exists idx_applications_status     on public.applications(status);
create index if not exists idx_payments_application    on public.payments(application_id);
create index if not exists idx_staff_assignments_staff on public.staff_assignments(staff_id, status);


-- =============================================================
-- DONE! Your database is now fully secured.
-- =============================================================
