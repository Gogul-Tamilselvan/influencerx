-- =============================================================
-- FIX: Infinite recursion in RLS policies
-- Run this in Supabase SQL Editor
-- =============================================================
-- The previous policies queried public.users FROM WITHIN a policy
-- ON public.users → causes infinite recursion in Postgres RLS.
-- 
-- FIX: Drop all recursive policies. Admin/Staff use the service
-- role key which BYPASSES RLS entirely — no policy needed for them.
-- =============================================================

alter table public.users
  add column if not exists assigned_staff_id uuid references public.users(id) on delete set null;

create index if not exists idx_users_assigned_staff
  on public.users(assigned_staff_id, status);

-- Ensure the staff assignment table exists before applying its RLS.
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

create index if not exists idx_staff_assignments_staff
  on public.staff_assignments(staff_id, status);

-- ── Drop the broken recursive policies ──────────────────────
drop policy if exists "Admin/staff can read all users"         on public.users;
drop policy if exists "Admins can manage campaigns"            on public.campaigns;
drop policy if exists "Admin/staff can view all applications"  on public.applications;
drop policy if exists "Admin can view all payments"            on public.payments;
drop policy if exists "Staff can view own assignments"         on public.staff_assignments;
drop policy if exists "Staff can read assigned creators"       on public.users;

-- ── Keep only the safe, non-recursive policies ───────────────

-- USERS: each user reads/updates only their own row
-- (Admin uses service role → bypasses RLS → no policy needed)
drop policy if exists "Users can read own profile"   on public.users;
drop policy if exists "Users can update own profile" on public.users;

create policy "Users can read own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Staff can read assigned creators"
  on public.users for select
  using (auth.uid() = assigned_staff_id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- Allow users to INSERT their own row (needed for signup upsert)
drop policy if exists "Users can insert own profile" on public.users;
create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id);

-- CAMPAIGNS: any authenticated user can view
drop policy if exists "Authenticated users can view campaigns" on public.campaigns;
create policy "Authenticated users can view campaigns"
  on public.campaigns for select
  using (auth.uid() is not null);

-- APPLICATIONS: creators manage their own
drop policy if exists "Creators can view own applications"   on public.applications;
drop policy if exists "Creators can apply to campaigns"      on public.applications;
drop policy if exists "Creators can update own applications" on public.applications;

create policy "Creators can view own applications"
  on public.applications for select
  using (auth.uid() = creator_id);

create policy "Creators can apply to campaigns"
  on public.applications for insert
  with check (auth.uid() = creator_id);

create policy "Creators can update own applications"
  on public.applications for update
  using (auth.uid() = creator_id);

-- PAYMENTS: creators view their own payments
drop policy if exists "Creators can view own payments" on public.payments;
create policy "Creators can view own payments"
  on public.payments for select
  using (
    exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.creator_id = auth.uid()
    )
  );

-- STAFF ASSIGNMENTS: staff can view only their own assigned work
-- (Admin uses service role → bypasses RLS → no policy needed)
alter table public.staff_assignments enable row level security;

create policy "Staff can view own assignments"
  on public.staff_assignments for select
  using (auth.uid() = staff_id);
