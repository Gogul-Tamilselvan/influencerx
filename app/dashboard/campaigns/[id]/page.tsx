import { createServerSupabase } from "@/lib/supabase/server";
import { requireInfluencerApproved } from "@/lib/auth";
import { TopBar } from "@/app/components";
import { Briefcase, IndianRupee, Calendar, CheckCircle2, ArrowLeft, Building2, Send, Sparkles, CircleDashed } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { applyToCampaign } from "@/app/actions";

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
    .select("*")
    .eq("campaign_id", campaign.id)
    .eq("creator_id", profile.id)
    .maybeSingle();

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
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Budget</p>
                  <p className="text-lg font-bold text-slate-900">₹{campaign.budget.toLocaleString()}</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="text-amber-600 shrink-0">
                  <Calendar className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Deadline</p>
                  <p className="text-lg font-bold text-slate-900">{new Date(campaign.deadline).toLocaleDateString()}</p>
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
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <h3 className="font-bold text-emerald-900 text-lg">Application Submitted</h3>
                  <p className="text-emerald-700 mt-1">You already applied for this campaign. We will notify you if selected.</p>
                </div>
              ) : (
                <form action={applyToCampaign}>
                  <input type="hidden" name="campaign_id" value={campaign.id} />
                  <button type="submit" className="app-button w-full flex items-center justify-center gap-2 text-base py-3.5">
                    <Send className="w-5 h-5" /> Apply for Campaign
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
