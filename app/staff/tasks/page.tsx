import { requireStaff } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { acceptApplication, reviewSubmission } from "@/app/actions";
import { TopBar } from "@/app/components";
import { ClipboardList, ExternalLink, Check } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

type RelationName = { name?: string } | { name?: string }[] | null;
type RelationCampaign = { title?: string; brand_name?: string } | { title?: string; brand_name?: string }[] | null;

interface TaskRow {
  id: string;
  status: string;
  post_link: string | null;
  caption: string | null;
  review_feedback: string | null;
  creator: RelationName;
  campaign: RelationCampaign;
}

function relationOne<T>(value: T | T[] | null) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function StaffTasksPage() {
  const staff = await requireStaff();
  const supabase = await createAdminSupabase();

  const { data: tasks } = await supabase
    .from("applications")
    .select("id, status, post_link, caption, review_feedback, creator:users!applications_creator_id_fkey!inner(name, assigned_staff_id), campaign:campaigns(title, brand_name)")
    .in("status", ["applied", "active", "submitted", "resubmitted"])
    .eq("creator.assigned_staff_id", staff.id)
    .order("updated_at", { ascending: false })
    .limit(50);

  const safeTasks = ((tasks ?? []) as TaskRow[]).map((task) => ({
    ...task,
    campaignTitle: relationOne(task.campaign)?.title,
    brandName: relationOne(task.campaign)?.brand_name,
    creatorName: relationOne(task.creator)?.name,
  }));

  return (
    <>
      <TopBar title="Task Tracking" subtitle="Review submissions and activate influencer tasks" />
      <main className="p-6 md:p-8">
        <div className="app-card">
          <div className="flex items-center gap-3 mb-6">
            <ClipboardList className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900">Active Applications</h2>
            <span className="ml-auto text-sm font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
              {safeTasks.length}
            </span>
          </div>

          {safeTasks.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No active tasks to review.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {safeTasks.map((task) => (
                <div key={task.id} className="rounded-xl border border-gray-100 bg-gray-50/50 p-5 hover:border-blue-100 transition-all">
                  <div className="flex flex-col md:flex-row gap-4 justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-gray-900">{task.campaignTitle}</h3>
                        <span className={`badge badge-${task.status}`}>{task.status}</span>
                      </div>
                      <p className="text-sm text-gray-500">
                        Influencer: <span className="font-semibold text-gray-700">{task.creatorName}</span>
                        {task.brandName && <> · <span className="text-blue-600 font-medium">{task.brandName}</span></>}
                      </p>
                      {task.post_link && (
                        <Link
                          href={task.post_link}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg hover:bg-blue-100 transition"
                        >
                          <ExternalLink className="w-3 h-3" /> View Deliverable
                        </Link>
                      )}
                      {task.caption && (
                        <p className="mt-2 text-xs text-gray-600 bg-gray-100 rounded-lg px-3 py-2 italic">
                          &ldquo;{task.caption}&rdquo;
                        </p>
                      )}
                      {task.review_feedback && (
                        <p className="mt-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                          Feedback: {task.review_feedback}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 w-full md:w-[340px] shrink-0">
                      {task.status === "applied" && (
                        <form action={acceptApplication}>
                          <input type="hidden" name="application_id" value={task.id} />
                          <button className="app-button w-full">Activate Task</button>
                        </form>
                      )}
                      {(task.status === "submitted" || task.status === "resubmitted") && (
                        <form action={reviewSubmission} className="flex gap-2">
                          <input type="hidden" name="application_id" value={task.id} />
                          <select name="decision" className="app-input !py-2 text-sm bg-white shrink-0 w-32" required>
                            <option value="approved">Approve</option>
                            <option value="rejected">Reject</option>
                          </select>
                          <input name="feedback" className="app-input !py-2 text-sm flex-1" placeholder="Feedback (if rejecting)…" />
                          <button className="flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-3.5 py-2 text-white font-semibold hover:bg-blue-700 transition shrink-0">
                            <Check className="w-4 h-4" />
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
