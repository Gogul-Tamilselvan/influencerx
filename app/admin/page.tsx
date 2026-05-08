import { requireAdmin } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { approveCreator, rejectCreator } from "@/app/actions";
import { TopBar } from "@/app/components";
import { 
  Users, Megaphone, ClipboardList, IndianRupee, Clock, 
  CheckCircle, TrendingUp, Activity, ArrowRight,
  BarChart3, CreditCard, AlertCircle, ChevronRight, Briefcase,
  XCircle, Filter, Eye, LayoutDashboard, Inbox, Wallet
} from "lucide-react";
import Link from "next/link";

export const revalidate = 30;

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
    { data: pendingReviewCreators },
    { data: allCampaignsData },
    { data: allPaymentsData }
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
      .select("id, status, campaigns(title, brand_name, budget, creator_budget), users!applications_creator_id_fkey(name, email, price_per_reel)")
      .eq("status", "approved")
      .order("updated_at", { ascending: false })
      .limit(10),
    supabase.from("users")
      .select("id, name, email, niche, followers_count, status, created_at")
      .eq("role", "creator")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(5),
    supabase.from("campaigns").select("budget, creator_budget"),
    supabase.from("payments").select("amount, payment_status")
  ]);

  const totalCreators = (pendingCreators ?? 0) + (approvedCreators ?? 0) + (rejectedCreators ?? 0);
  const totalCampaigns = (openCampaigns ?? 0) + (closedCampaigns ?? 0);
  const totalTasks = (appliedTasks ?? 0) + (activeTasks ?? 0) + (submittedTasks ?? 0) + (approvedTasks ?? 0) + (paidTasks ?? 0) + (completedTasks ?? 0);
  const needsAttention = (pendingCreators ?? 0) + (appliedTasks ?? 0) + (submittedTasks ?? 0);

  const totalBrandRevenue = allCampaignsData?.reduce((acc, c) => acc + (Number((c as any).budget) || 0), 0) ?? 0;
  // Budgeted: what we planned to pay creators
  const budgetedCreatorPayouts = allCampaignsData?.reduce((acc, c) => {
    const cb = (c as any).creator_budget;
    return acc + (cb !== null && cb !== undefined ? Number(cb) : 0);
  }, 0) ?? 0;
  // Actual: what we actually paid out (only 'paid' payment records)
  const totalCreatorPayouts = allPaymentsData?.filter((p: any) => p.payment_status === 'paid').reduce((acc, p) => acc + (Number(p.amount) || 0), 0) ?? 0;
  // Profit = Brand Revenue - actual payouts made
  const totalAdminProfit = totalBrandRevenue - totalCreatorPayouts;

  // Sum of all creator payouts currently awaiting payment (status = approved)
  const totalDueAmount = (awaitingPayment ?? []).reduce((acc: number, app: any) => {
    const campaign = Array.isArray(app.campaigns) ? app.campaigns[0] : app.campaigns;
    const creator = Array.isArray(app.users) ? app.users[0] : app.users;
    const amount = campaign?.creator_budget ?? creator?.price_per_reel ?? 0;
    return acc + Number(amount);
  }, 0);

  const kpiCards = [
    { label: "Total Creators", value: totalCreators, icon: Users, tone: "text-blue-600 bg-blue-50", subtext: undefined as string | undefined },
    { label: "All Campaigns", value: totalCampaigns, icon: Megaphone, tone: "text-indigo-600 bg-indigo-50", subtext: undefined as string | undefined },
    { label: "Total Tasks", value: totalTasks, icon: ClipboardList, tone: "text-emerald-600 bg-emerald-50", subtext: undefined as string | undefined },
    { 
      label: "Payments Due", 
      value: approvedTasks ?? 0, 
      icon: IndianRupee, 
      tone: (approvedTasks ?? 0) > 0 ? "text-rose-600 bg-rose-50" : "text-amber-600 bg-amber-50",
      subtext: (approvedTasks ?? 0) > 0 && totalDueAmount > 0 ? `₹${totalDueAmount.toLocaleString()} pending` : undefined
    },
  ];

  return (
    <>
      <TopBar title="Admin Dashboard" subtitle="Platform overview and key metrics" />
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">

        {/* Contextual alert cards — one per action type */}
        {((pendingCreators ?? 0) > 0 || (appliedTasks ?? 0) > 0 || (submittedTasks ?? 0) > 0 || (approvedTasks ?? 0) > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

            {/* KYC Pending */}
            {(pendingCreators ?? 0) > 0 && (
              <div className="flex items-center gap-4 bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 border border-amber-200">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-amber-700 uppercase tracking-widest">KYC Pending</p>
                  <p className="text-2xl font-extrabold text-amber-900 leading-tight">{pendingCreators}</p>
                  <p className="text-[11px] text-amber-600 font-medium">creator{(pendingCreators ?? 0) > 1 ? 's' : ''} awaiting verification</p>
                </div>
                <Link href="/admin/creators" className="shrink-0 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-sm">
                  Review
                </Link>
              </div>
            )}

            {/* New Campaign Applications */}
            {(appliedTasks ?? 0) > 0 && (
              <div className="flex items-center gap-4 bg-blue-50 border border-blue-200 rounded-2xl p-5 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0 border border-blue-200">
                  <Inbox className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-blue-700 uppercase tracking-widest">New Applications</p>
                  <p className="text-2xl font-extrabold text-blue-900 leading-tight">{appliedTasks}</p>
                  <p className="text-[11px] text-blue-600 font-medium">campaign application{(appliedTasks ?? 0) > 1 ? 's' : ''} to review</p>
                </div>
                <Link href="/admin/campaigns" className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-sm">
                  Review
                </Link>
              </div>
            )}

            {/* Submitted Tasks */}
            {(submittedTasks ?? 0) > 0 && (
              <div className="flex items-center gap-4 bg-teal-50 border border-teal-200 rounded-2xl p-5 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center shrink-0 border border-teal-200">
                  <ClipboardList className="w-6 h-6 text-teal-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-teal-700 uppercase tracking-widest">Task Submissions</p>
                  <p className="text-2xl font-extrabold text-teal-900 leading-tight">{submittedTasks}</p>
                  <p className="text-[11px] text-teal-600 font-medium">deliverable{(submittedTasks ?? 0) > 1 ? 's' : ''} waiting for review</p>
                </div>
                <Link href="/admin/tasks" className="shrink-0 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-sm">
                  Review
                </Link>
              </div>
            )}
            {/* Payments Due */}
            {(approvedTasks ?? 0) > 0 && (
              <div className="flex items-center gap-4 bg-rose-50 border border-rose-200 rounded-2xl p-5 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center shrink-0 border border-rose-200">
                  <IndianRupee className="w-6 h-6 text-rose-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-rose-700 uppercase tracking-widest">Payments Due</p>
                  <p className="text-2xl font-extrabold text-rose-900 leading-tight">
                    {totalDueAmount > 0 ? `₹${totalDueAmount.toLocaleString()}` : `${approvedTasks} creator${(approvedTasks ?? 0) > 1 ? 's' : ''}`}
                  </p>
                  <p className="text-[11px] text-rose-600 font-medium">
                    {approvedTasks} creator{(approvedTasks ?? 0) > 1 ? 's' : ''} waiting for payout
                  </p>
                </div>
                <Link href="/admin/campaigns" className="shrink-0 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-sm">
                  Pay Now
                </Link>
              </div>
            )}

          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Brand Revenue */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/5 to-blue-500/5 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1 flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-indigo-500" /> Total Brand Revenue
              </p>
              <p className="text-2xl font-extrabold text-slate-900">₹{totalBrandRevenue.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Across all {totalCampaigns} campaigns</p>
            </div>
          </div>

          {/* Creator Payouts — actual paid */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-500/5 to-orange-500/5 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1 flex items-center gap-2">
                <IndianRupee className="w-3.5 h-3.5 text-amber-500" /> Creator Payouts
              </p>
              <p className="text-2xl font-extrabold text-slate-900">₹{totalCreatorPayouts.toLocaleString()}</p>
              {budgetedCreatorPayouts > 0 && budgetedCreatorPayouts !== totalCreatorPayouts && (
                <p className="text-[10px] text-amber-600 font-semibold mt-1">
                  ₹{budgetedCreatorPayouts.toLocaleString()} budgeted · ₹{(budgetedCreatorPayouts - totalCreatorPayouts).toLocaleString()} still due
                </p>
              )}
              {totalCreatorPayouts === 0 && (
                <p className="text-[10px] text-slate-400 font-medium mt-1">No payments released yet</p>
              )}
            </div>
          </div>

          {/* Platform Profit — based on actual payouts */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1 flex items-center gap-2">
                <Wallet className="w-3.5 h-3.5 text-emerald-500" /> Platform Profit
              </p>
              <p className="text-2xl font-extrabold text-emerald-600">₹{totalAdminProfit.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-1">
                Revenue − actual payouts made
              </p>
            </div>
          </div>
        </section>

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
              {kpi.subtext && <p className="text-[10px] font-bold text-rose-500 mt-1">{kpi.subtext}</p>}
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
              <StatusBar label="Submitted" value={submittedTasks ?? 0} total={totalTasks} color="bg-teal-400" />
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
