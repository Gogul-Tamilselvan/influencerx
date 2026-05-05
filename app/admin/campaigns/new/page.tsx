import { requireAdmin } from "@/lib/auth";
import { createCampaign } from "@/app/actions";
import { TopBar } from "@/app/components";
import { Megaphone, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function NewCampaignPage() {
  await requireAdmin();

  return (
    <>
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">
        <div className="max-w-3xl mx-auto space-y-6">
          <Link href="/admin/campaigns" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Campaigns
          </Link>

          <section className="bg-white border border-slate-200 rounded-[2rem] p-8 md:p-10 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                <Megaphone className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Launch New Campaign</h1>
                <p className="text-slate-500 font-medium text-sm mt-1">Set the requirements, budget, and deliverables for creators.</p>
              </div>
            </div>

            <form action={createCampaign} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Brand Name</label>
                  <input name="brand_name" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors" placeholder="e.g. Nike" required />
                </div>
                <div>
                  <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Campaign Title</label>
                  <input name="title" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors" placeholder="Summer Drop" required />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Deliverables</label>
                <textarea name="deliverables" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors min-h-[120px] resize-none" placeholder="What exactly does the creator need to post? e.g. 1 Instagram Reel + 2 Story mentions" required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Budget / Payout (₹)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                    <input name="budget" type="number" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors !pl-8" placeholder="15000" required />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Application Deadline</label>
                  <input name="deadline" type="date" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors" required />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 block">Creator Requirements</label>
                <textarea name="requirements" className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors min-h-[120px] resize-none" placeholder="Minimum follower count, target niche, engagement rate expectations, etc." required />
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button type="submit" className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 active:scale-[0.98]">
                  <Megaphone className="w-5 h-5" /> Launch Campaign Now
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
