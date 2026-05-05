import { requireAdmin } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { approveCreator, rejectCreator } from "@/app/actions";
import { TopBar } from "@/app/components";
import { 
  Users, Megaphone, ClipboardList, DollarSign, Clock, 
  CheckCircle, TrendingUp, Activity, ArrowRight, Zap,
  BarChart3, CreditCard, AlertCircle, ChevronRight, Briefcase,
  XCircle, Filter, Eye, LayoutDashboard, Inbox
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const supabase = await createAdminSupabase();

  const [
    { count: pendingCreators },
    { count: approvedCreators },
    { count: rejectedCreators },
    { count: openCampaigns },
    { count: closedCampaigns },
    { count: appliedTasks },
    { count: activeTasks },
    { count: submittedTasks },
    { count: approvedTasks },
    { count: paidTasks },
    { count: completedTasks },
    { data: recentCreators },
    { data: recentActivity },
    { data: awaitingPayment },
    { data: pendingReviewCreators }
  ] = await Promise.all([
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "pending"),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "approved"),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "rejected"),
    supabase.from("campaigns").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("campaigns").select("*", { count: "exact", head: true }).eq("status", "closed"),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "applied"),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("applications").select("*", { count: "exact", head: true }).in("status", ["submitted", "resubmitted"]),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "paid"),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "completed"),
    supabase.from("users").select("id, name, niche, followers_count, status, created_at").eq("role", "creator").order("created_at", { ascending: false }).limit(5),
    supabase.from("applications")
      .select("id, status, updated_at, campaign:campaigns(id, title, brand_name), creator:users!applications_creator_id_fkey(name)")
      .in("status", ["applied", "submitted", "resubmitted"])
      .order("updated_at", { ascending: false })
      .limit(8),
    supabase.from("applications")
      .select("id, status, campaigns(title, brand_name, budget), users!applications_creator_id_fkey(name, email)")
      .eq("status", "approved")
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase.from("users")
      .select("id, name, email, niche, followers_count, status, created_at")
      .eq("role", "creator")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(5)
  ]);

  const totalCreators = (pendingCreators ?? 0) + (approvedCreators ?? 0) + (rejectedCreators ?? 0);
  const totalCampaigns = (openCampaigns ?? 0) + (closedCampaigns ?? 0);
  const totalTasks = (appliedTasks ?? 0) + (activeTasks ?? 0) + (submittedTasks ?? 0) + (approvedTasks ?? 0) + (paidTasks ?? 0) + (completedTasks ?? 0);
  const needsAttention = (pendingCreators ?? 0) + (appliedTasks ?? 0) + (submittedTasks ?? 0);

  const kpiCards = [
    { label: "Total Creators", value: totalCreators, icon: Users, tone: "text-violet-600 bg-violet-50" },
    { label: "All Campaigns", value: totalCampaigns, icon: Megaphone, tone: "text-blue-600 bg-blue-50" },
    { label: "Total Tasks", value: totalTasks, icon: ClipboardList, tone: "text-emerald-600 bg-emerald-50" },
    { label: "Payments Due", value: approvedTasks ?? 0, icon: DollarSign, tone: "text-amber-600 bg-amber-50" },
  ];

  return (
    <>
      <TopBar title="Admin Dashboard" subtitle="Platform overview and key metrics" />
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">

        {needsAttention > 0 && (
          <section className="rounded-3xl p-7 relative overflow-hidden bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 shadow-xl shadow-indigo-600/20 text-white">
             <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 70% 50%, white 2px, transparent 2px)", backgroundSize: "32px 32px" }} />
             <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
               <div className="flex items-center gap-5">
                 <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30">
                   <Zap className="w-7 h-7 text-amber-300" />
                 </div>
                 <div>
                   <h2 className="text-xl font-extrabold tracking-tight">{needsAttention} items need attention</h2>
                   <p className="text-indigo-100 font-medium">
                     {pendingCreators ?? 0} KYC pending · {appliedTasks ?? 0} new applications · {submittedTasks ?? 0} reviews
                   </p>
                 </div>
               </div>
               <div className="flex gap-3">
                 <Link href="/admin/creators" className="bg-white text-indigo-700 px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-50 transition-all flex items-center gap-2 group shadow-lg">
                   Review KYC
                 </Link>
                 <Link href="/admin/tasks" className="bg-indigo-800 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-900 transition-all flex items-center gap-2 group shadow-lg border border-white/15">
                   Review Tasks
                 </Link>
               </div>
             </div>
          </section>
        )}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((kpi) => (
            <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{kpi.label}</p>
                <span className={`w-9 h-9 rounded-xl inline-flex items-center justify-center ${kpi.tone}`}>
                  <kpi.icon className="w-4 h-4" />
                </span>
              </div>
              <p className="mt-4 text-2xl font-extrabold text-slate-900">{kpi.value}</p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                Creator Lifecycle
              </h3>
              <span className="text-[10px] font-bold text-slate-400">{totalCreators} total</span>
            </div>
            <div className="space-y-5">
              <StatusBar label="Pending Review" value={pendingCreators ?? 0} total={totalCreators} color="bg-amber-400" textColor="text-amber-700" />
              <StatusBar label="Approved" value={approvedCreators ?? 0} total={totalCreators} color="bg-blue-600" textColor="text-blue-700" />
              <StatusBar label="Rejected" value={rejectedCreators ?? 0} total={totalCreators} color="bg-slate-200" textColor="text-slate-500" />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                Task Pipeline
              </h3>
              <span className="text-[10px] font-bold text-slate-400">{totalTasks} total</span>
            </div>
            <div className="space-y-4">
              <StatusBar label="Applied" value={appliedTasks ?? 0} total={totalTasks} color="bg-blue-400" />
              <StatusBar label="Active" value={activeTasks ?? 0} total={totalTasks} color="bg-indigo-400" />
              <StatusBar label="Submitted" value={submittedTasks ?? 0} total={totalTasks} color="bg-purple-400" />
              <StatusBar label="Approved (Due)" value={approvedTasks ?? 0} total={totalTasks} color="bg-amber-400" />
              <StatusBar label="Paid & Done" value={(paidTasks ?? 0) + (completedTasks ?? 0)} total={totalTasks} color="bg-emerald-500" />
            </div>
          </div>
        </section>

        <div className="flex flex-col lg:flex-row gap-8">
          
          <div className="flex-1 space-y-8">
            
            {/* Recent Activity (Includes Applied Tasks) */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest text-xs">
                  <Inbox className="w-4 h-4 text-blue-600" />
                  Action Required
                </h3>
                <span className="text-[10px] font-bold text-slate-400">Applications & Submissions</span>
              </div>
              <div className="divide-y divide-slate-100">
                {recentActivity?.length === 0 ? (
                  <div className="py-20 text-center">
                    <ClipboardList className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 font-medium">No pending actions.</p>
                  </div>
                ) : (
                  recentActivity?.map((s) => (
                    <div key={s.id} className="p-6 hover:bg-slate-50/50 transition-all flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:border-blue-200 transition-all">
                           <Briefcase className="w-5 h-5 text-slate-400 group-hover:text-blue-600" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm leading-tight">{(s.campaign as any)?.title}</p>
                          <p className="text-xs text-slate-500 mt-1 font-medium">{(s.creator as any)?.name} · {(s.campaign as any)?.brand_name}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`badge badge-${s.status} !text-[10px]`}>{s.status}</span>
                        <Link href={`/admin/campaigns/${(s.campaign as any)?.id}`} className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Pending Creator Review */}
            {(pendingReviewCreators?.length ?? 0) > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-blue-50/30">
                  <h3 className="font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest text-xs">
                    <Clock className="w-4 h-4 text-blue-600" />
                    KYC Verification Required
                  </h3>
                  <Link href="/admin/creators" className="text-xs font-bold text-blue-600 hover:underline">View All</Link>
                </div>
                <div className="divide-y divide-slate-50">
                  {pendingReviewCreators?.map((c) => (
                    <div key={c.id} className="p-6 flex items-center justify-between group hover:bg-slate-50 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-lg shadow-md">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{c.name}</p>
                          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{c.niche} · {Number(c.followers_count).toLocaleString()} followers</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/creators/${c.id}`} className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <form action={approveCreator}>
                          <input type="hidden" name="creator_id" value={c.id} />
                          <button className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-sm">
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          <div className="lg:w-[360px] shrink-0 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Quick Actions</h3>
              <div className="grid grid-cols-1 gap-3">
                <Link href="/admin/creators" className="flex items-center gap-4 p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 transition-all group border border-amber-100/50">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <Users className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Creator Review</p>
                    <p className="text-[10px] font-medium text-amber-700/70">{pendingCreators ?? 0} pending kyc</p>
                  </div>
                </Link>
                <Link href="/admin/campaigns" className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50 hover:bg-blue-100 transition-all group border border-blue-100/50">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <Megaphone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">New Campaign</p>
                    <p className="text-[10px] font-medium text-blue-700/70">{openCampaigns ?? 0} active campaigns</p>
                  </div>
                </Link>
                <Link href="/admin/tasks" className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 transition-all group border border-emerald-100/50">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <ClipboardList className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Task Pipeline</p>
                    <p className="text-[10px] font-medium text-emerald-700/70">{submittedTasks ?? 0} need review</p>
                  </div>
                </Link>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">New Signups</h3>
                <Link href="/admin/creators" className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest">View All</Link>
              </div>
              <div className="space-y-4">
                {recentCreators?.map((c) => (
                  <div key={c.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shrink-0">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{c.name}</p>
                      <p className="text-[10px] text-slate-500 font-medium truncate">{c.niche} · {Number(c.followers_count).toLocaleString()} followers</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

function StatusBar({
  label, value, total, color, textColor = "text-slate-700",
}: {
  label: string; value: number; total: number; color: string; textColor?: string;
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-[10px] mb-1.5 uppercase tracking-wider font-bold">
        <span className="text-slate-400">{label}</span>
        <span className={textColor}>{value} <span className="text-slate-300 font-medium">({pct}%)</span></span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
