import { applyToCampaign, updatePricePerReel } from "@/app/actions";
import { TopBar } from "@/app/components";
import { TaskSubmissionForm, PaymentStatusBadge } from "@/app/dashboard/TaskSubmissionForm";
import { requireCreator } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  Briefcase, CheckCircle2, AlertCircle, LayoutDashboard,
  TrendingUp, Activity, MapPin,
  Clock, Check, UserCheck, Sparkles, IndianRupee, Mail, ChevronRight,
  Wallet, Settings2, Plus, BarChart3, Bell, X
} from "lucide-react";
import Link from "next/link";

type CampaignRelation = { title?: string } | { title?: string }[] | null;

interface ApplicationRow {
  id: string;
  status: string;
  post_link: string | null;
  caption: string | null;
  review_feedback: string | null;
  submission_images: string[] | null;
  campaign: CampaignRelation;
}

export const revalidate = 30;

export default async function CreatorDashboard({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const profile = await requireCreator();
  const supabase = await createServerSupabase();
  const page = Math.max(1, Number((await searchParams).page ?? "1"));
  const perPage = 10;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  /* ─── PENDING STATE ─── */
  if (profile.status === "pending") {
    return (
      <>
        <TopBar title="Onboarding" subtitle="Profile Verification" />
        <main className="p-6 md:p-10 space-y-8 bg-[#f8fafc] min-h-screen">

          {/* Hero Banner */}
          <div className="rounded-[32px] p-8 md:p-12 relative overflow-hidden bg-blue-600 shadow-xl shadow-blue-600/20">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 70% 50%, white 2px, transparent 2px)", backgroundSize: "32px 32px" }} />
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-6 bg-white/20 text-white backdrop-blur">
                  <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
                  Application Under Review
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-3">
                  You&apos;re almost in, {profile.name}!
                </h1>
                <p className="text-lg text-blue-100">Our team is reviewing your creator profile. Hang tight!</p>
              </div>
              <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/10 backdrop-blur text-white text-sm font-bold border border-white/20 shadow-inner shrink-0">
                <Clock className="w-5 h-5 text-amber-300" />
                Est. 24–72 hours
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="app-card p-10">
            <h3 className="font-bold text-slate-900 mb-10 text-lg">Verification Progress</h3>
            <div className="relative flex justify-between items-start">
              <div className="absolute left-0 top-6 w-full h-1 bg-slate-100 rounded-full" />
              <div className="absolute left-0 top-6 h-1 bg-blue-600 transition-all duration-1000 rounded-full" style={{ width: "50%" }} />
              {[
                { icon: Check, label: "Account Created", sub: "Details submitted", done: true, active: false },
                { icon: Clock, label: "Under Review", sub: "24–72 hours", done: false, active: true },
                { icon: UserCheck, label: "Approved", sub: "Start earning", done: false, active: false },
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-4 z-10 w-1/3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-sm ${
                    step.done ? "bg-blue-600 text-white shadow-blue-200"
                    : step.active ? "bg-white border-4 border-blue-600 text-blue-600"
                    : "bg-white border-4 border-slate-100 text-slate-300"
                  }`}>
                    <step.icon className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                    <p className={`font-bold text-sm ${step.active ? "text-blue-600" : step.done ? "text-slate-900" : "text-slate-400"}`}>{step.label}</p>
                    <p className="text-xs text-slate-500 mt-1">{step.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* What's Next */}
          <div>
            <h3 className="font-bold text-slate-900 mb-5 text-lg">What happens after approval?</h3>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: Briefcase, color: "bg-blue-50 text-blue-600", title: "Access Campaigns", desc: "Browse and apply for exclusive brand campaigns that match your niche." },
                { icon: Sparkles, color: "bg-purple-50 text-purple-600", title: "Create & Submit", desc: "Follow campaign briefs, create content and submit deliverables directly." },
                { icon: IndianRupee, color: "bg-emerald-50 text-emerald-600", title: "Get Paid Fast", desc: "After approval, payments are processed instantly to your UPI account." },
              ].map(f => (
                <div key={f.title} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${f.color}`}>
                    <f.icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 mb-2 text-base">{f.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Support */}
          <div className="rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-blue-50/50 border border-blue-100">
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="font-bold text-slate-900 text-lg">Need help with your application?</p>
                <p className="text-sm text-slate-500 mt-1">Our support team is ready to assist you.</p>
              </div>
            </div>
            <button className="btn-secondary shrink-0">
              Contact Support <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </main>
      </>
    );
  }

  /* ─── APPROVED DASHBOARD ─── */
  const [{ data: campaigns }, { data: applications }, { data: appliedCampaigns }, { data: paymentsData }] = await Promise.all([
    supabase.from("campaigns").select("*").eq("status", "open").range(from, to).order("created_at", { ascending: false }),
    supabase.from("applications")
      .select("id, status, post_link, caption, review_feedback, submission_images, campaign:campaigns(title)")
      .eq("creator_id", profile.id)
      .order("created_at", { ascending: false })
      .range(from, to),
    supabase.from("applications")
      .select("campaign_id")
      .eq("creator_id", profile.id),
    supabase.from("payments")
      .select("id, amount, payment_status, created_at, applications!inner(creator_id, campaign:campaigns(title, brand_name))")
      .eq("applications.creator_id", profile.id)
      .order("created_at", { ascending: false })
  ]);

  const totalEarnings = paymentsData?.filter(p => p.payment_status === 'paid').reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;
  const pendingEarnings = paymentsData?.filter(p => p.payment_status === 'pending').reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;

  const appliedIds = new Set(appliedCampaigns?.map(a => a.campaign_id) ?? []);

  const safeApplications = ((applications ?? []) as ApplicationRow[]).map((app) => ({
    ...app,
    campaignTitle: Array.isArray(app.campaign) ? app.campaign[0]?.title : app.campaign?.title,
  }));

  const activeTasks = safeApplications.filter(a => a.status === "active").length;
  const completedTasks = safeApplications.filter(a => a.status === "completed").length;
  const submittedTasks = safeApplications.filter(a => a.status === "submitted" || a.status === "resubmitted").length;
  const profileCompletion = Math.min(
    100,
    [profile.name, profile.instagram_link, profile.niche, profile.location, profile.price_per_reel].filter(Boolean).length * 20
  );
  const statusMeta: Record<string, { label: string; tone: string; note: string }> = {
    applied: { label: "Applied", tone: "bg-blue-50 text-blue-700 border-blue-100", note: "Waiting for campaign acceptance" },
    active: { label: "In Progress", tone: "bg-indigo-50 text-indigo-700 border-indigo-100", note: "Submit your deliverables" },
    submitted: { label: "Submitted", tone: "bg-amber-50 text-amber-700 border-amber-100", note: "Under admin review" },
    resubmitted: { label: "Resubmitted", tone: "bg-sky-50 text-sky-700 border-sky-100", note: "Rework shared, pending review" },
    approved: { label: "Approved", tone: "bg-emerald-50 text-emerald-700 border-emerald-100", note: "Ready for payout processing" },
    paid: { label: "Paid", tone: "bg-teal-50 text-teal-700 border-teal-100", note: "Payment completed successfully" },
    completed: { label: "Completed", tone: "bg-slate-100 text-slate-700 border-slate-200", note: "Task closed" },
    rejected: { label: "Needs Fix", tone: "bg-rose-50 text-rose-700 border-rose-100", note: "Review feedback available" },
    pending: { label: "Pending", tone: "bg-amber-50 text-amber-700 border-amber-100", note: "Awaiting next action" },
  };

  return (
    <>
      <TopBar title="Dashboard" subtitle={`Welcome back, ${profile.name}!`} />
      <main className="p-3 md:p-10 space-y-4 md:space-y-6 bg-[#f8fafc] min-h-screen">

        {/* ── Admin Notice Banner ─────────────────────────── */}
        {(profile as any).notice && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 md:p-5 flex items-start gap-3 md:gap-4 shadow-sm">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200">
              <Bell className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-amber-700 uppercase tracking-widest mb-1">
                {(profile as any).notice_title || "Notice from Admin"}
              </p>
              <p className="text-sm font-medium text-amber-900 leading-relaxed whitespace-pre-wrap">
                {(profile as any).notice}
              </p>
            </div>
          </div>
        )}
        <section className="bg-white rounded-3xl border border-slate-200 p-4 md:p-7 shadow-sm">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5 md:gap-6">
            <div className="flex items-start gap-3 md:gap-4">
              {profile.profile_picture_url ? (
                <img src={profile.profile_picture_url} alt={profile.name} className="w-12 h-12 md:w-14 md:h-14 rounded-2xl object-cover shadow-sm shrink-0" />
              ) : (
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-lg md:text-xl font-bold shadow-sm shrink-0">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900">{profile.name}</h2>
                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {profile.location || "Unknown"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
                    <Activity className="w-3.5 h-3.5" />
                    {Number(profile.followers_count ?? 0).toLocaleString()} followers
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1">
                    <BarChart3 className="w-3.5 h-3.5" />
                    {profile.niche || "Creator"}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-500 mb-2">Profile Completion</p>
                  <div className="w-full max-w-xs h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${profileCompletion}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 w-full xl:w-auto">
              <Link href="/dashboard/campaigns" className="btn-secondary !rounded-xl !px-4 !py-2.5 text-sm justify-center">
                <Plus className="w-4 h-4" />
                Browse Campaigns
              </Link>
              <Link href="/dashboard/settings" className="btn-secondary !rounded-xl !px-4 !py-2.5 text-sm justify-center">
                <Settings2 className="w-4 h-4" />
                Edit Profile
              </Link>
              <div className="sm:col-span-2 border border-slate-200 rounded-xl p-3 bg-slate-50/60">
                <form action={updatePricePerReel} className="flex flex-col sm:flex-row sm:items-end gap-2">
                  <div className="w-full">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Rate Per Reel</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
                      <input
                        name="price_per_reel" type="number"
                        defaultValue={profile.price_per_reel ?? ""}
                        placeholder="5000"
                        className="app-input !pl-7 !py-2.5 text-sm font-semibold border-slate-200"
                      />
                    </div>
                  </div>
                  <button type="submit" className="app-button !rounded-xl !py-2.5 !px-4 text-xs h-[42px]">
                    Update Rate
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 xl:grid-cols-5 gap-3 md:gap-4">
          {[
            { label: "Open Campaigns", value: campaigns?.length ?? 0, icon: Briefcase, tone: "text-blue-600 bg-blue-50" },
            { label: "Active Tasks", value: activeTasks, icon: Activity, tone: "text-indigo-600 bg-indigo-50" },
            { label: "In Review", value: submittedTasks, icon: TrendingUp, tone: "text-amber-600 bg-amber-50" },
            { label: "Completed", value: completedTasks, icon: CheckCircle2, tone: "text-teal-600 bg-teal-50" },
            { label: "Total Earnings", value: `₹${totalEarnings.toLocaleString()}`, icon: Wallet, tone: "text-emerald-600 bg-emerald-50", subtext: pendingEarnings > 0 ? `+ ₹${pendingEarnings.toLocaleString()} pending` : undefined },
          ].map((item) => (
            <div key={item.label} className="bg-white border border-slate-200 rounded-2xl p-3 md:p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <p className="text-[10px] md:text-xs font-semibold text-slate-500 uppercase tracking-wider">{item.label}</p>
                <span className={`w-7 h-7 md:w-9 md:h-9 rounded-xl inline-flex items-center justify-center ${item.tone}`}>
                  <item.icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </span>
              </div>
              <p className="mt-3 md:mt-5 text-lg md:text-2xl font-extrabold text-slate-900">{item.value}</p>
              {item.subtext && <p className="text-[9px] md:text-[10px] font-bold text-amber-600 mt-1">{item.subtext}</p>}
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl flex flex-col h-fit shadow-sm overflow-hidden">
            <div className="p-4 md:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <h3 className="font-bold text-slate-900 text-sm">Recommended Campaigns</h3>
              <Link href="/dashboard/campaigns" className="text-xs font-bold text-blue-600 hover:underline">
                View All
              </Link>
            </div>

            <div className="overflow-y-auto p-3 md:p-4 space-y-3 max-h-[700px]">
              {campaigns?.length === 0 ? (
                <div className="py-8 text-center text-sm font-medium text-slate-400">No campaigns available.</div>
              ) : (
                campaigns?.map((c) => (
                  <div key={c.id} className="p-3 md:p-4 rounded-xl border border-slate-200 hover:border-blue-200 hover:bg-blue-50/40 transition-colors group">
                    <div className="flex items-start justify-between mb-1">
                      <p className="font-bold text-slate-900 text-sm leading-tight group-hover:text-blue-600 transition-colors pr-2">{c.title}</p>
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">{c.brand_name}</p>

                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 bg-white">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Payout</p>
                        <span className="font-extrabold text-emerald-600 text-sm">
                          {c.creator_budget 
                            ? `₹${Number(c.creator_budget).toLocaleString()}`
                            : profile.price_per_reel 
                              ? `₹${Number(profile.price_per_reel).toLocaleString()}`
                              : 'Contact admin'}
                        </span>
                      </div>
                      {appliedIds.has(c.id) ? (
                        <div className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                        </div>
                      ) : (
                        <form action={applyToCampaign}>
                          <input type="hidden" name="campaign_id" value={c.id} />
                          <button className="app-button !py-1.5 !px-3 !rounded-lg text-[10px] !shadow-none">
                            Apply
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>


      </main>
    </>
  );
}
