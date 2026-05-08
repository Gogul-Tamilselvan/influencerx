import { createServerSupabase } from "@/lib/supabase/server";
import { requireInfluencerApproved } from "@/lib/auth";
import { TopBar } from "@/app/components";
import { Briefcase, IndianRupee, Calendar, CheckCircle2, ArrowRight, Sparkles, Clock3, BarChart3 } from "lucide-react";
import CampaignListClient from "./CampaignListClient";

export const revalidate = 30;

export default async function CampaignsPage() {
  const profile = await requireInfluencerApproved();
  const supabase = await createServerSupabase();

  // Fetch all campaigns and user's applications
  const [{ data: campaigns }, { data: userApplications }] = await Promise.all([
    supabase.from("campaigns")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("applications")
      .select("campaign_id, status, created_at, payments(amount, payment_status)")
      .eq("creator_id", profile.id)
  ]);

  return (
    <>
      <TopBar title="Campaigns" subtitle="Discover and apply for brand deals" />
      <main className="p-6 md:p-10 bg-[#f8fafc] min-h-screen space-y-6">
        <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-7 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Available Campaigns</h1>
              <p className="text-slate-500 mt-2 text-base md:text-lg">Explore curated opportunities and apply to collaborate with top brands.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Open</p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">{campaigns?.filter(c => c.status === 'open').length ?? 0}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Applied</p>
                <p className="mt-1 text-xl font-extrabold text-blue-700">{userApplications?.length ?? 0}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 col-span-2 md:col-span-1">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">New This Week</p>
                <p className="mt-1 text-xl font-extrabold text-emerald-700">
                  {campaigns?.filter((c) => {
                    const created = new Date(c.created_at).getTime();
                    return c.status === 'open' && (Date.now() - created <= 7 * 24 * 60 * 60 * 1000);
                  }).length ?? 0}
                </p>
              </div>
            </div>
          </div>
        </section>

        <CampaignListClient campaigns={campaigns || []} userApplications={userApplications || []} profile={profile} />
      </main>
    </>
  );
}
