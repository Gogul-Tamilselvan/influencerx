import {
  acceptApplication,
  completeTask,
  markPaymentPaid,
  reviewSubmission,
  rejectApplication,
} from "@/app/actions";
import { TopBar } from "@/app/components";
import { requireAdminOrStaff } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import {
  ClipboardList, ExternalLink, Check, X, DollarSign, Award,
  User, Briefcase, Image as ImageIcon, FileText, Clock, ChevronRight,
  AlertCircle, CheckCircle2, Activity, Sparkles, Workflow
} from "lucide-react";
import Link from "next/link";
import { ActiveCampaignsClient } from "./ActiveCampaignsClient";

type RelationName = { name?: string; instagram_link?: string; followers_count?: number; niche?: string } | null | any[];
type RelationTitle = { title?: string; brand_name?: string; budget?: number } | null | any[];

interface TaskRow {
  id: string;
  status: string;
  post_link: string | null;
  caption: string | null;
  review_feedback: string | null;
  submission_images: string[] | null;
  creator: RelationName;
  campaign: RelationTitle;
  campaign_id: string;
}

const STAGES = [
  { key: "applied",    label: "New Applications", color: "border-blue-200 bg-blue-50/30",     badge: "bg-blue-100 text-blue-700" },
  { key: "active",     label: "Campaigns Active", color: "border-amber-200 bg-amber-50/30",   badge: "bg-amber-100 text-amber-700" },
  { key: "submitted",  label: "Submitted",        color: "border-purple-200 bg-purple-50/30", badge: "bg-purple-100 text-purple-700" },
  { key: "resubmitted",label: "Resubmitted",      color: "border-indigo-200 bg-indigo-50/30", badge: "bg-indigo-100 text-indigo-700" },
  { key: "approved",   label: "Approved – Pay",   color: "border-emerald-200 bg-emerald-50/30",badge: "bg-emerald-100 text-emerald-700" },
  { key: "paid",       label: "Paid",             color: "border-slate-200 bg-slate-50",       badge: "bg-slate-100 text-slate-600" },
  { key: "completed",  label: "Completed",        color: "border-slate-200 bg-slate-50",       badge: "bg-slate-100 text-slate-500" },
  { key: "rejected",   label: "Rejected",         color: "border-red-200 bg-red-50/30",        badge: "bg-red-100 text-red-600" },
];

export const dynamic = "force-dynamic";

export default async function AdminTasksPage() {
  await requireAdminOrStaff();
  const supabase = await createAdminSupabase();
  const { data: tasks } = await supabase
    .from("applications")
    .select("id, status, post_link, caption, review_feedback, submission_images, campaign_id, creator:users!applications_creator_id_fkey(name, instagram_link, followers_count, niche), campaign:campaigns(title, brand_name, budget)")
    .order("created_at", { ascending: false })
    .limit(200);

  const safeTasks = ((tasks ?? []) as TaskRow[]).map((task) => ({
    ...task,
    campaignId: task.campaign_id,
    campaignTitle: Array.isArray(task.campaign) ? task.campaign[0]?.title : (task.campaign as any)?.title,
    brandName: Array.isArray(task.campaign) ? task.campaign[0]?.brand_name : (task.campaign as any)?.brand_name,
    budget: Array.isArray(task.campaign) ? task.campaign[0]?.budget : (task.campaign as any)?.budget,
    creatorName: Array.isArray(task.creator) ? task.creator[0]?.name : (task.creator as any)?.name,
    creatorInsta: Array.isArray(task.creator) ? task.creator[0]?.instagram_link : (task.creator as any)?.instagram_link,
    creatorFollowers: Array.isArray(task.creator) ? task.creator[0]?.followers_count : (task.creator as any)?.followers_count,
    creatorNiche: Array.isArray(task.creator) ? task.creator[0]?.niche : (task.creator as any)?.niche,
  }));

  const byStatus = (status: string) => safeTasks.filter(t => t.status === status);

  return (
    <>
      <main className="p-6 md:p-10 bg-[#f8fafc] min-h-screen space-y-6">
        <section className="relative overflow-hidden rounded-[2rem] bg-slate-900 text-white shadow-2xl shadow-slate-200">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-blue-500/10 to-transparent"></div>
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/20 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="relative p-8 lg:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-blue-300 text-xs font-bold uppercase tracking-widest mb-5 backdrop-blur-md">
                  <Workflow className="w-3.5 h-3.5" /> Pipeline Command Center
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
                  Task Management
                </h2>
                <p className="text-slate-400 text-base md:text-lg max-w-xl leading-relaxed font-medium">
                  Process applications, review creator deliverables, confirm payouts, and track campaign completion from one central queue.
                </p>
              </div>

              <div className="flex gap-3">
                {[
                  { label: "New Applied", value: byStatus("applied").length, color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/20" },
                  { label: "Needs Review", value: byStatus("submitted").length + byStatus("resubmitted").length, color: "text-purple-400", bg: "bg-purple-400/10 border-purple-400/20" },
                  { label: "Payout Due", value: byStatus("approved").length, color: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/20" },
                ].map((stat) => (
                  <div key={stat.label} className={`px-6 py-5 rounded-2xl border backdrop-blur-md ${stat.bg}`}>
                    <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-950/50 rounded-2xl border border-white/10 p-2 backdrop-blur-md overflow-x-auto scrollbar-hide">
              <div className="flex items-center min-w-max gap-1">
                {STAGES.map((s, idx) => (
                  <div key={s.key} className="flex items-center">
                    <div className="px-5 py-3 rounded-xl hover:bg-white/5 transition-colors group cursor-default">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-tight mb-1 group-hover:text-slate-300 transition-colors">{s.label}</p>
                      <p className="text-xl font-black text-slate-200">{byStatus(s.key).length}</p>
                    </div>
                    {idx < STAGES.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-slate-700 mx-1 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* NEW APPLICATIONS – Review Profile & Accept/Reject */}
        {byStatus("applied").length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-blue-600" />
              New Applications
              <span className="ml-1 text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">{byStatus("applied").length}</span>
            </h2>
            <div className="space-y-3">
              {byStatus("applied").map(task => (
                <div key={task.id} className="group bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 rounded-2xl p-5 flex flex-col md:flex-row items-center gap-5 transition-all">
                  {/* Creator Profile */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-sm">
                      {task.creatorName?.charAt(0)?.toUpperCase() ?? "C"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-extrabold text-slate-900 text-base">{task.creatorName}</p>
                        {task.creatorInsta && (
                          <Link href={task.creatorInsta} target="_blank" className="text-blue-500 hover:text-blue-700 transition">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1"><User className="w-3 h-3"/> {Number(task.creatorFollowers ?? 0).toLocaleString()} followers</span>
                        {task.creatorNiche && <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-bold">{task.creatorNiche}</span>}
                      </div>
                      <p className="text-sm font-semibold text-slate-700 mt-2">
                        Campaign: <Link href={`/admin/campaigns/${task.campaignId}`} className="text-blue-600 hover:text-blue-800 hover:underline">{task.campaignTitle}</Link> <span className="text-slate-400 font-normal">· {task.brandName}</span>
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 shrink-0 mt-4 md:mt-0 bg-slate-50 p-2 rounded-2xl border border-slate-100 group-hover:border-blue-100 transition-colors">
                    <form action={acceptApplication}>
                      <input type="hidden" name="application_id" value={task.id} />
                      <button className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/20 transition-all active:scale-95">
                        <Check className="w-4 h-4" /> Accept
                      </button>
                    </form>
                    <form action={rejectApplication}>
                      <input type="hidden" name="application_id" value={task.id} />
                      <button className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-red-600 text-sm font-bold hover:bg-red-50 hover:border-red-200 transition-all active:scale-95">
                        <X className="w-4 h-4" /> Reject
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SUBMITTED / RESUBMITTED – Review Deliverables */}
        {(byStatus("submitted").length > 0 || byStatus("resubmitted").length > 0) && (
          <section>
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-600" />
              Pending Review
              <span className="ml-1 text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                {byStatus("submitted").length + byStatus("resubmitted").length}
              </span>
            </h2>
            <div className="space-y-3">
              {[...byStatus("submitted"), ...byStatus("resubmitted")].map(task => (
                <div key={task.id} className="group bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-purple-300 rounded-2xl p-5 transition-all">
                  <div className="flex flex-col md:flex-row items-start gap-6">
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <Link href={`/admin/campaigns/${task.campaignId}`} className="font-extrabold text-slate-900 hover:text-blue-600 transition-colors text-lg">
                          {task.campaignTitle}
                        </Link>
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${task.status === "resubmitted" ? "bg-indigo-100 text-indigo-700" : "bg-purple-100 text-purple-700"}`}>
                          {task.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 font-medium mb-4">
                        Creator: <strong className="text-slate-800">{task.creatorName}</strong> <span className="mx-1 text-slate-300">|</span> Brand: {task.brandName} <span className="mx-1 text-slate-300">|</span> Budget: <strong className="text-slate-800">₹{Number(task.budget ?? 0).toLocaleString()}</strong>
                      </p>

                      <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 space-y-3">
                        {/* Post Link */}
                        {task.post_link && (
                          <div className="flex items-center gap-2">
                            <Link href={task.post_link} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline">
                              <ExternalLink className="w-4 h-4" /> View Post / Reel
                            </Link>
                          </div>
                        )}

                        {/* Caption */}
                        {task.caption && (
                          <div className="text-sm text-slate-600">
                            <strong className="block text-slate-800 text-xs uppercase tracking-wide mb-1">Caption</strong>
                            <p className="italic bg-white p-3 rounded-lg border border-slate-200">{task.caption}</p>
                          </div>
                        )}

                        {/* Submission Images */}
                        {(task.submission_images ?? []).length > 0 && (
                          <div>
                            <strong className="block text-slate-800 text-xs uppercase tracking-wide mb-2">Proof / Screenshots</strong>
                            <div className="flex flex-wrap gap-2">
                              {(task.submission_images ?? []).map((url, i) => (
                                <Link key={i} href={url} target="_blank"
                                  className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white px-3 py-2 rounded-lg hover:bg-slate-100 transition border border-slate-200 shadow-sm hover:shadow">
                                  <ImageIcon className="w-4 h-4 text-purple-500" /> Screenshot {i + 1}
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Approve / Reject with feedback */}
                    <div className="shrink-0 w-full md:w-[320px] bg-slate-50 p-4 rounded-xl border border-slate-100 group-hover:border-purple-100 transition-colors">
                      <form action={reviewSubmission} className="space-y-3">
                        <input type="hidden" name="application_id" value={task.id} />
                        <textarea
                          name="feedback"
                          rows={3}
                          placeholder="Review feedback (required if rejecting)..."
                          className="app-input !py-3 text-sm w-full resize-none bg-white border-slate-200 focus:border-purple-400 focus:ring-purple-400"
                        />
                        <div className="flex gap-2">
                          <button name="decision" value="approved" className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-bold hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/20 transition-all active:scale-95">
                            <CheckCircle2 className="w-4 h-4" /> Approve
                          </button>
                          <button name="decision" value="rejected" className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-red-600 text-sm font-bold hover:bg-red-50 hover:border-red-200 transition-all active:scale-95">
                            <X className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* APPROVED – Process Payment */}
        {byStatus("approved").length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              Approved — Process Payment
              <span className="ml-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">{byStatus("approved").length}</span>
            </h2>
            <div className="space-y-3">
              {byStatus("approved").map(task => (
                <div key={task.id} className="group bg-white border border-emerald-200 shadow-sm hover:shadow-md hover:border-emerald-400 rounded-2xl p-5 flex flex-col md:flex-row items-center gap-5 transition-all">
                  <div className="flex-1">
                    <Link href={`/admin/campaigns/${task.campaignId}`} className="font-extrabold text-slate-900 hover:text-emerald-600 transition-colors text-lg mb-1 block">{task.campaignTitle}</Link>
                    <p className="text-sm text-slate-500 font-medium">
                      Creator: <strong className="text-slate-800">{task.creatorName}</strong> <span className="mx-1 text-slate-300">|</span> Payout: <strong className="text-emerald-600 text-base">₹{Number(task.budget ?? 0).toLocaleString()}</strong>
                    </p>
                    <div className="inline-flex items-center gap-2 mt-3 p-2 bg-emerald-50 rounded-lg text-xs font-bold text-emerald-700 border border-emerald-100">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      Payment due within 7 business days
                    </div>
                  </div>
                  <form action={markPaymentPaid} className="flex flex-col gap-3 w-full md:w-[320px] shrink-0 bg-slate-50 p-4 rounded-xl border border-slate-100 group-hover:border-emerald-100 transition-colors">
                    <input type="hidden" name="application_id" value={task.id} />
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">₹</span>
                        <input name="amount" type="number" placeholder="Amount" required
                          className="app-input !py-2.5 !pl-7 text-sm w-full bg-white" />
                      </div>
                      <input name="transaction_reference" placeholder="Txn Ref" required
                        className="app-input !py-2.5 text-sm flex-1 bg-white" />
                    </div>
                    <button className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-bold hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/20 transition-all active:scale-95">
                      <DollarSign className="w-4 h-4" /> Confirm Payout
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PAID – Mark Complete */}
        {byStatus("paid").length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-slate-500" />
              Paid — Mark Complete
              <span className="ml-1 text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">{byStatus("paid").length}</span>
            </h2>
            <div className="space-y-3">
              {byStatus("paid").map(task => (
                <div key={task.id} className="group bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-400 rounded-2xl p-5 flex flex-col md:flex-row items-center gap-5 transition-all">
                  <div className="flex-1">
                    <Link href={`/admin/campaigns/${task.campaignId}`} className="font-extrabold text-slate-900 hover:text-slate-600 transition-colors text-lg">{task.campaignTitle}</Link>
                    <p className="text-sm text-slate-500 font-medium mt-1">Creator: <strong className="text-slate-800">{task.creatorName}</strong></p>
                  </div>
                  <form action={completeTask} className="flex flex-col md:flex-row gap-3 w-full md:w-auto bg-slate-50 p-3 rounded-xl border border-slate-100 group-hover:border-slate-200 transition-colors">
                    <input type="hidden" name="application_id" value={task.id} />
                    <input name="success_metrics" placeholder="Success metrics (e.g. 50k views)" className="app-input !py-2.5 text-sm flex-1 md:w-64 bg-white" />
                    <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-800 text-white text-sm font-bold hover:bg-slate-900 hover:shadow-lg hover:shadow-slate-800/20 transition-all active:scale-95 whitespace-nowrap">
                      <Award className="w-4 h-4 text-amber-400" /> Mark Complete
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ACTIVE CAMPAIGNS (ongoing) */}
        <ActiveCampaignsClient tasks={byStatus("active")} />

        {/* All empty */}
        {safeTasks.length === 0 && (
          <div className="text-center py-24 text-slate-400">
            <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-bold text-lg">No applications yet.</p>
            <p className="text-sm mt-1">Once creators apply to campaigns, they will appear here.</p>
          </div>
        )}

      </main>
    </>
  );
}
