import { createServerSupabase } from "@/lib/supabase/server";
import { requireInfluencerApproved } from "@/lib/auth";
import { TopBar } from "@/app/components";
import { Briefcase, IndianRupee, Calendar, CheckCircle2, ArrowRight, Sparkles, Clock3, BarChart3 } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CampaignsPage() {
  const profile = await requireInfluencerApproved();
  const supabase = await createServerSupabase();

  // Fetch all open campaigns and user's applications
  const [{ data: campaigns }, { data: userApplications }] = await Promise.all([
    supabase.from("campaigns")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false }),
    supabase.from("applications")
      .select("campaign_id")
      .eq("creator_id", profile.id)
  ]);

  const appliedIds = new Set(userApplications?.map(a => a.campaign_id) ?? []);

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
                <p className="mt-1 text-xl font-extrabold text-slate-900">{campaigns?.length ?? 0}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Applied</p>
                <p className="mt-1 text-xl font-extrabold text-blue-700">{appliedIds.size}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 col-span-2 md:col-span-1">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">New This Week</p>
                <p className="mt-1 text-xl font-extrabold text-emerald-700">
                  {campaigns?.filter((c) => {
                    const created = new Date(c.created_at).getTime();
                    return Date.now() - created <= 7 * 24 * 60 * 60 * 1000;
                  }).length ?? 0}
                </p>
              </div>
            </div>
          </div>
        </section>

        {!campaigns || campaigns.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="text-blue-600 mx-auto mb-4 flex justify-center">
              <Briefcase className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No Open Campaigns</h3>
            <p className="text-slate-500">There are no open campaigns right now. New opportunities will appear here.</p>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {campaigns.map((campaign) => {
              const isApplied = appliedIds.has(campaign.id);
              return (
                <article key={campaign.id} className={`bg-white rounded-3xl border shadow-sm overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md group flex flex-col ${isApplied ? "border-blue-200" : "border-slate-200"}`}>
                  <div className="p-6 border-b border-slate-100 flex-1 relative">
                    {isApplied && (
                      <div className="absolute top-6 right-6 flex items-center gap-1.5 py-1 px-3 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider shadow-lg shadow-blue-200">
                        <CheckCircle2 className="w-3 h-3" /> Applied
                      </div>
                    )}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                        {campaign.brand_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 leading-tight">{campaign.brand_name}</h3>
                        <p className="text-xs text-slate-500 font-medium">{new Date(campaign.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 mb-3 pr-24">{campaign.title}</h4>
                    <p className="text-sm text-slate-600 line-clamp-3 mb-4 leading-relaxed min-h-[60px]">{campaign.requirements}</p>

                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 inline-flex items-center gap-1">
                          <IndianRupee className="w-3 h-3 text-emerald-600" /> Budget
                        </p>
                        <p className="font-bold text-slate-900 text-sm">₹{campaign.budget.toLocaleString()}</p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-amber-600" /> Deadline
                        </p>
                        <p className="font-bold text-slate-900 text-sm">{new Date(campaign.deadline).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                        <Clock3 className="w-3.5 h-3.5" />
                        Active now
                      </span>
                      <span className="inline-flex items-center gap-1 text-blue-600 font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Recommended
                      </span>
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50/60">
                    <Link 
                      href={`/dashboard/campaigns/${campaign.id}`} 
                      className={`w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                        isApplied 
                        ? "bg-white border border-blue-600 text-blue-600 hover:bg-blue-50" 
                        : "bg-white border border-slate-200 text-slate-900 hover:border-blue-600 hover:text-blue-600"
                      }`}
                    >
                      {isApplied ? "View Application" : "View Details"}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </>
  );
}
