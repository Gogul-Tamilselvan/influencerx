import { TopBar } from "@/app/components";
import { requireCreator } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { LayoutDashboard } from "lucide-react";
import { WorkflowListClient } from "./WorkflowListClient";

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

export default async function WorkflowPage() {
  const profile = await requireCreator();
  const supabase = await createServerSupabase();

  const { data: applications } = await supabase
    .from("applications")
    .select("id, status, post_link, caption, review_feedback, submission_images, campaign:campaigns(title)")
    .eq("creator_id", profile.id)
    .order("created_at", { ascending: false });

  const safeApplications = ((applications ?? []) as ApplicationRow[]).map((app) => ({
    ...app,
    campaignTitle: Array.isArray(app.campaign) ? app.campaign[0]?.title : app.campaign?.title,
  }));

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
      <TopBar title="Active Workflow" subtitle="Manage your ongoing campaigns and submit deliverables" />
      <main className="p-4 md:p-10 bg-[#f8fafc] min-h-screen">
        <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between bg-slate-50/70 gap-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-lg">
              <LayoutDashboard className="w-5 h-5 text-blue-600" />
              Active Workflow
            </h3>
            <span className="text-sm font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
              {safeApplications.length} total assignments
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[600px]">
              <div className="grid grid-cols-12 gap-4 px-4 py-3 md:px-6 border-b border-slate-100 bg-slate-50/40 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <div className="col-span-6">Campaign</div>
                <div className="col-span-3">Status</div>
                <div className="col-span-3 text-right">Stage</div>
              </div>

              <WorkflowListClient safeApplications={safeApplications} statusMeta={statusMeta} />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
