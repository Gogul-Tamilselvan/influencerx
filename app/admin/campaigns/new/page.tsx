import { requireAdmin } from "@/lib/auth";
import { TopBar } from "@/app/components";
import { Megaphone, ArrowLeft } from "lucide-react";
import Link from "next/link";
import NewCampaignForm from "./NewCampaignForm";

export default async function NewCampaignPage() {
  await requireAdmin();

  return (
    <>
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">
        <div className="max-w-2xl mx-auto space-y-6">
          <Link href="/admin/campaigns" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Campaigns
          </Link>

          <section className="bg-white border border-slate-200 rounded-[2rem] p-8 md:p-10 shadow-sm">
            {/* Header */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                <Megaphone className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Launch New Campaign</h1>
                <p className="text-slate-500 font-medium text-sm mt-1">Fill in the details across 2 quick steps.</p>
              </div>
            </div>

            <NewCampaignForm />
          </section>
        </div>
      </main>
    </>
  );
}
