import { createServerSupabase } from "@/lib/supabase/server";
import { requireInfluencerApproved } from "@/lib/auth";
import { TopBar } from "@/app/components";
import { Briefcase, IndianRupee, Calendar, CheckCircle2, ArrowLeft, Building2, Sparkles, CircleDashed } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { applyToCampaign } from "@/app/actions";
import { ApplyButton } from "./ApplyButton";

export default async function CampaignDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireInfluencerApproved();
  const { id } = await params;
  const supabase = await createServerSupabase();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", id)
    .single();

  if (!campaign) notFound();

  // Check if already applied
  const { data: existingApp } = await supabase
    .from("applications")
    .select("*, payments(payment_status)")
    .eq("campaign_id", campaign.id)
    .eq("creator_id", profile.id)
    .maybeSingle();

  let statusConfig = {
    title: "Application Submitted",
    desc: "You already applied for this campaign. We will notify you if selected.",
    tone: "bg-blue-50 border-blue-100 text-blue-900",
    iconTone: "text-blue-500",
    icon: CheckCircle2
  };

  if (existingApp) {
    switch (existingApp.status) {
      case 'active':
        statusConfig = { title: "Application Approved", desc: "You are selected! Please check your tasks to submit deliverables.", tone: "bg-indigo-50 border-indigo-100 text-indigo-900", iconTone: "text-indigo-500", icon: Sparkles };
        break;
      case 'submitted':
      case 'resubmitted':
        statusConfig = { title: "Under Review", desc: "Your deliverables have been submitted and are waiting for admin review.", tone: "bg-amber-50 border-amber-100 text-amber-900", iconTone: "text-amber-500", icon: CircleDashed };
        break;
      case 'approved':
        statusConfig = { title: "Deliverables Approved", desc: "Your work was approved. Awaiting payment processing.", tone: "bg-emerald-50 border-emerald-100 text-emerald-900", iconTone: "text-emerald-500", icon: CheckCircle2 };
        break;
      case 'rejected':
        statusConfig = { title: "Needs Revision", desc: "Your deliverables need changes. Please check feedback.", tone: "bg-rose-50 border-rose-100 text-rose-900", iconTone: "text-rose-500", icon: CircleDashed };
        break;
      case 'completed':
        const payment = Array.isArray(existingApp.payments) ? existingApp.payments[0] : existingApp.payments;
        const isPaid = payment?.payment_status === 'paid';
        statusConfig = { 
          title: isPaid ? "Campaign Completed (Paid)" : "Campaign Completed (Payment Pending)", 
          desc: isPaid ? "Task finished and payment has been received." : "Task finished. Awaiting final payment clearance.", 
          tone: "bg-teal-50 border-teal-100 text-teal-900", 
          iconTone: "text-teal-500", 
          icon: CheckCircle2 
        };
        break;
      default:
        // 'applied'
        break;
    }
  }

  return (
    <>
      <TopBar title="Campaign Details" subtitle={campaign.brand_name} />
      <main className="p-6 md:p-10 bg-[#f8fafc] min-h-screen space-y-6">
        <Link href="/dashboard/campaigns" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Campaigns
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 md:p-10 border-b border-slate-100 bg-slate-50/60">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-sm">
                  {campaign.brand_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{campaign.title}</h1>
                  <div className="flex items-center gap-2 text-slate-500 mt-1">
                    <Building2 className="w-4 h-4" />
                    <span className="font-medium">{campaign.brand_name}</span>
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-lg text-sm font-bold uppercase tracking-wide">
                <CircleDashed className="w-3.5 h-3.5" />
                {campaign.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="text-emerald-600 shrink-0">
                  <IndianRupee className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Campaign Payout</p>
                  <p className="text-lg font-bold text-slate-900">
                    {campaign.creator_budget 
                      ? `₹${Number(campaign.creator_budget).toLocaleString()}`
                      : profile.price_per_reel 
                        ? `₹${Number(profile.price_per_reel).toLocaleString()} (your rate)`
                        : "Contact admin"}
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="text-amber-600 shrink-0">
                  <Calendar className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Deadline</p>
                  <p className="text-lg font-bold text-slate-900">{new Date(campaign.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-10 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-blue-600" /> Requirements
                </h3>
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{campaign.requirements || "No requirements shared yet."}</p>
              </section>
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" /> Deliverables
                </h3>
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{campaign.deliverables || "No deliverables shared yet."}</p>
              </section>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 md:p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-2 inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                Application Status
              </h3>
              {existingApp ? (
                <div className={`border rounded-2xl p-6 text-center ${statusConfig.tone}`}>
                  <statusConfig.icon className={`w-8 h-8 mx-auto mb-2 ${statusConfig.iconTone}`} />
                  <h3 className="font-bold text-lg">{statusConfig.title}</h3>
                  <p className="mt-1 opacity-90">{statusConfig.desc}</p>
                </div>
              ) : (
                <ApplyButton campaignId={campaign.id} />
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
