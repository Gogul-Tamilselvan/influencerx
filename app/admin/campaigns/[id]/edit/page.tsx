import { requireAdmin } from "@/lib/auth";
import { updateCampaign } from "@/app/actions";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { Megaphone, ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 30;

export default async function EditCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createAdminSupabase();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", id)
    .single();

  if (!campaign) notFound();

  return (
    <>
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">
        <div className="max-w-3xl mx-auto space-y-6">
          <Link href={`/admin/campaigns/${id}`} className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Campaign Review
          </Link>

          <section className="bg-white border border-slate-200 rounded-[2rem] p-8 md:p-10 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-sm">
                <Megaphone className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Edit Campaign</h1>
                <p className="text-slate-500 font-medium text-sm mt-1">Update the details and requirements for this campaign.</p>
              </div>
            </div>

            <form action={updateCampaign} className="space-y-6">
              <input type="hidden" name="campaign_id" value={id} />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Brand Name</label>
                  <input name="brand_name" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors" defaultValue={campaign.brand_name} required />
                </div>
                <div>
                  <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Campaign Title</label>
                  <input name="title" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors" defaultValue={campaign.title} required />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Deliverables</label>
                <textarea name="deliverables" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors min-h-[120px] resize-none" defaultValue={campaign.deliverables} required />
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-4">
                <p className="text-xs font-black text-indigo-700 uppercase tracking-widest flex items-center gap-2">
                  💰 Pricing (Admin Only — Creators cannot see these)
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Brand Budget (₹)</label>
                    <p className="text-[11px] text-slate-500 mb-2">Total amount charged to the brand</p>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                      <input name="budget" type="number" className="app-input w-full bg-white border-slate-200 focus:bg-white transition-colors !pl-8" defaultValue={campaign.budget} required />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Creator Payout (₹)</label>
                    <p className="text-[11px] text-slate-500 mb-2">Amount you pay out to creators</p>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                      <input name="creator_budget" type="number" className="app-input w-full bg-white border-slate-200 focus:bg-white transition-colors !pl-8" defaultValue={campaign.creator_budget ?? ''} placeholder="Leave blank to use brand budget" />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Application Deadline</label>
                <input name="deadline" type="date" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors" defaultValue={campaign.deadline ? new Date(campaign.deadline).toISOString().split('T')[0] : ''} required />
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Creator Requirements</label>
                <textarea name="requirements" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors min-h-[120px] resize-none" defaultValue={campaign.requirements} required />
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Status</label>
                <select name="status" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors" defaultValue={campaign.status}>
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                  <option value="paused">Paused</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button type="submit" className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 active:scale-[0.98]">
                  <Save className="w-5 h-5" /> Save Campaign Changes
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
