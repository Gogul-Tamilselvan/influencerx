import { requireStaff } from "@/lib/auth";
import { completeMyStaffAssignment } from "@/app/actions";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { TopBar } from "@/app/components";
import {
  Users,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  BriefcaseBusiness,
  CalendarDays,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Relation<T> = T | T[] | null;

interface RecentSubmission {
  id: string;
  status: string;
  campaigns: Relation<{ title?: string; brand_name?: string }>;
  users: Relation<{ name?: string }>;
}

function relationOne<T>(value: Relation<T>) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function StaffDashboardPage() {
  const staff = await requireStaff();
  const supabase = await createAdminSupabase();

  const [
    { count: pendingCreators },
    { count: approvedCreators },
    { count: rejectedCreators },
    { count: activeTasks },
    { count: submittedTasks },
    { count: completedTasks },
    { data: recentCreators },
    { data: recentSubmissions },
    { data: myAssignments },
  ] = await Promise.all([
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "pending").eq("assigned_staff_id", staff.id),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "approved").eq("assigned_staff_id", staff.id),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "rejected").eq("assigned_staff_id", staff.id),
    supabase.from("applications").select("*, users!applications_creator_id_fkey!inner(id)", { count: "exact", head: true }).eq("status", "active").eq("users.assigned_staff_id", staff.id),
    supabase.from("applications").select("*, users!applications_creator_id_fkey!inner(id)", { count: "exact", head: true }).in("status", ["submitted", "resubmitted"]).eq("users.assigned_staff_id", staff.id),
    supabase.from("applications").select("*, users!applications_creator_id_fkey!inner(id)", { count: "exact", head: true }).eq("status", "completed").eq("users.assigned_staff_id", staff.id),
    supabase.from("users").select("id, name, email, niche, followers_count, status, created_at").eq("role", "creator").eq("status", "pending").eq("assigned_staff_id", staff.id).order("created_at", { ascending: true }).limit(5),
    supabase
      .from("applications")
      .select("id, status, updated_at, campaigns(title, brand_name), users!applications_creator_id_fkey!inner(name, assigned_staff_id)")
      .in("status", ["submitted", "resubmitted"])
      .eq("users.assigned_staff_id", staff.id)
      .order("updated_at", { ascending: false })
      .limit(6),
    supabase
      .from("staff_assignments")
      .select("id, title, work_type, priority, status, due_date, notes, created_at")
      .eq("staff_id", staff.id)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const needsAction = (pendingCreators ?? 0) + (submittedTasks ?? 0);
  const openAssignments = (myAssignments ?? []).filter((assignment) => assignment.status !== "completed");
  const safeRecentSubmissions = ((recentSubmissions ?? []) as RecentSubmission[]).map((submission) => ({
    ...submission,
    campaignTitle: relationOne(submission.campaigns)?.title,
    brandName: relationOne(submission.campaigns)?.brand_name,
    creatorName: relationOne(submission.users)?.name,
  }));

  return (
    <>
      <TopBar title={`Welcome, ${staff.name}`} subtitle="Staff Dashboard — Review & track influencer activity" />
      <main className="p-6 md:p-8 space-y-7">

        {/* Attention Banner */}
        {needsAction > 0 && (
          <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 p-5 flex items-center justify-between text-white shadow-lg shadow-amber-500/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold">{needsAction} items need your attention</p>
                <p className="text-sm text-white/80">
                  {pendingCreators ?? 0} pending KYC · {submittedTasks ?? 0} submissions to review
                </p>
              </div>
            </div>
            <Link href="/staff/influencers" className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl text-sm font-bold shrink-0 transition-all">
              Review <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StaffKpi label="Pending KYC" value={pendingCreators ?? 0} sub="awaiting review" icon={Clock} color="amber" href="/staff/influencers" />
          <StaffKpi label="Approved" value={approvedCreators ?? 0} sub="active creators" icon={CheckCircle} color="emerald" href="/staff/influencers" />
          <StaffKpi label="Rejected" value={rejectedCreators ?? 0} sub="this cycle" icon={XCircle} color="red" href="/staff/influencers" />
          <StaffKpi label="Active Tasks" value={activeTasks ?? 0} sub="in progress" icon={Activity} color="blue" href="/staff/tasks" />
          <StaffKpi label="For Review" value={submittedTasks ?? 0} sub="submissions pending" icon={ClipboardList} color="purple" href="/staff/tasks" />
          <StaffKpi label="Completed" value={completedTasks ?? 0} sub="all time" icon={TrendingUp} color="teal" href="/staff/tasks" />
        </div>

        <section className="app-card">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <BriefcaseBusiness className="w-4.5 h-4.5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">My Assigned Work</h2>
              <p className="text-xs text-gray-500">{openAssignments.length} open assignments</p>
            </div>
          </div>

          {(myAssignments ?? []).length === 0 ? (
            <p className="text-center py-6 text-sm text-gray-400 italic">No assigned work yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {(myAssignments ?? []).map((assignment) => (
                <div key={assignment.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-bold text-slate-900 text-sm">{assignment.title}</h3>
                        <span className={`badge badge-${assignment.status}`}>{assignment.status}</span>
                      </div>
                      <p className="text-xs text-slate-500 capitalize">{assignment.work_type.replaceAll("_", " ")} · {assignment.priority} priority</p>
                      {assignment.due_date && (
                        <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                          <CalendarDays className="w-3.5 h-3.5" />
                          Due {new Date(`${assignment.due_date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      )}
                      {assignment.notes && (
                        <p className="text-xs text-slate-600 bg-white border border-slate-100 rounded-lg px-3 py-2 mt-3">{assignment.notes}</p>
                      )}
                    </div>
                    {assignment.status !== "completed" && (
                      <form action={completeMyStaffAssignment} className="shrink-0">
                        <input type="hidden" name="assignment_id" value={assignment.id} />
                        <button className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-all" title="Mark completed">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Pending KYC + Submissions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Pending KYC */}
          <div className="app-card">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
                <Users className="w-4.5 h-4.5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Pending KYC</h2>
                <p className="text-xs text-gray-500">Oldest first</p>
              </div>
              <Link href="/staff/influencers" className="ml-auto text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {recentCreators?.length === 0 ? (
                <p className="text-center py-6 text-sm text-gray-400 italic">No pending applications.</p>
              ) : recentCreators?.map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-amber-50/50 transition-all">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {c.name?.charAt(0)?.toUpperCase() ?? "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{c.name}</p>
                    <p className="text-xs text-gray-500 truncate">{c.niche} · {c.followers_count?.toLocaleString()} followers</p>
                  </div>
                  <span className="badge badge-pending shrink-0">Pending</span>
                </div>
              ))}
            </div>
          </div>

          {/* Submissions to Review */}
          <div className="app-card">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
                <ClipboardList className="w-4.5 h-4.5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Submissions to Review</h2>
                <p className="text-xs text-gray-500">Latest first</p>
              </div>
              <Link href="/staff/tasks" className="ml-auto text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {safeRecentSubmissions.length === 0 ? (
                <p className="text-center py-6 text-sm text-gray-400 italic">No submissions pending review.</p>
              ) : safeRecentSubmissions.map((s) => (
                <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-purple-50/50 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white shrink-0">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {s.campaignTitle ?? "—"}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {s.creatorName ?? "—"} · {s.brandName}
                    </p>
                  </div>
                  <span className={`badge badge-${s.status} shrink-0`}>{s.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

function StaffKpi({ label, value, sub, icon: Icon, color, href }: {
  label: string; value: number; sub: string; icon: React.ElementType; color: string; href: string;
}) {
  const palettes: Record<string, string> = {
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    teal: "bg-teal-50 text-teal-600",
  };
  const cls = palettes[color] ?? palettes.blue;
  return (
    <Link href={href} className="app-card !p-5 hover:-translate-y-0.5 hover:shadow-lg transition-all cursor-pointer">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${cls}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
      <p className="text-sm font-semibold text-gray-700 mt-0.5">{label}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </Link>
  );
}
