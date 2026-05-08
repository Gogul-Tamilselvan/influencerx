import { acceptApplication, rejectApplication } from "@/app/actions";
import { TopBar } from "@/app/components";
import { requireAdminOrStaff } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { ClipboardList, ExternalLink, Check, X, User, Briefcase } from "lucide-react";
import Link from "next/link";

export const revalidate = 15;

export default async function ApplyRequestsPage() {
  await requireAdminOrStaff();
  const supabase = await createAdminSupabase();
  
  // Fetch only applications that are pending ("applied")
  const { data: applications } = await supabase
    .from("applications")
    .select("id, status, campaign_id, created_at, creator:users!applications_creator_id_fkey(name, instagram_link, followers_count, niche), campaign:campaigns(title, brand_name)")
    .eq("status", "applied")
    .order("created_at", { ascending: false });

  const tasks = (applications ?? []).map((task) => ({
    id: task.id,
    campaignId: task.campaign_id,
    campaignTitle: Array.isArray(task.campaign) ? task.campaign[0]?.title : (task.campaign as any)?.title,
    brandName: Array.isArray(task.campaign) ? task.campaign[0]?.brand_name : (task.campaign as any)?.brand_name,
    creatorName: Array.isArray(task.creator) ? task.creator[0]?.name : (task.creator as any)?.name,
    creatorInsta: Array.isArray(task.creator) ? task.creator[0]?.instagram_link : (task.creator as any)?.instagram_link,
    creatorFollowers: Array.isArray(task.creator) ? task.creator[0]?.followers_count : (task.creator as any)?.followers_count,
    creatorNiche: Array.isArray(task.creator) ? task.creator[0]?.niche : (task.creator as any)?.niche,
  }));

  return (
    <>
      <TopBar title="Apply Requests" subtitle="Review and manage all pending campaign applications" />
      <main className="p-6 md:p-10 max-w-5xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Pending Applications</h1>
            <p className="text-slate-500 font-medium mt-1">Accept or reject creators who want to join your campaigns.</p>
          </div>
          <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-bold text-sm">
            {tasks.length} {tasks.length === 1 ? 'Request' : 'Requests'}
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-[2rem] p-12 text-center shadow-sm">
            <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <ClipboardList className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No Pending Requests</h3>
            <p className="text-slate-500">You're all caught up! There are no new campaign applications right now.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map(task => (
              <div key={task.id} className="group bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 transition-all">
                {/* Creator Profile */}
                <div className="flex items-center gap-5 flex-1 min-w-0 w-full">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black text-xl shrink-0 shadow-sm">
                    {task.creatorName?.charAt(0)?.toUpperCase() ?? "C"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <p className="font-extrabold text-slate-900 text-lg truncate">{task.creatorName}</p>
                      {task.creatorInsta && (
                        <Link href={task.creatorInsta} target="_blank" className="text-blue-500 hover:text-blue-700 transition shrink-0 bg-blue-50 p-1.5 rounded-lg">
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
                        <User className="w-3.5 h-3.5 text-slate-400"/> {Number(task.creatorFollowers ?? 0).toLocaleString()} followers
                      </span>
                      {task.creatorNiche && (
                        <span className="px-2.5 py-1 bg-slate-50 text-slate-600 rounded-md border border-slate-100 font-bold truncate max-w-[150px]">
                          {task.creatorNiche}
                        </span>
                      )}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-start gap-2">
                      <Briefcase className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-0.5">Wants to join</p>
                        <p className="text-sm font-semibold text-slate-700">
                          <Link href={`/admin/campaigns/${task.campaignId}`} className="text-blue-600 hover:text-blue-800 hover:underline">{task.campaignTitle}</Link> <span className="text-slate-400 font-normal">· {task.brandName}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 shrink-0 mt-4 md:mt-0 w-full md:w-auto bg-slate-50 p-3 rounded-2xl border border-slate-100 group-hover:border-blue-100 transition-colors">
                  <form action={acceptApplication} className="flex-1 md:flex-none">
                    <input type="hidden" name="application_id" value={task.id} />
                    <button className="w-full flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/20 transition-all active:scale-95">
                      <Check className="w-4 h-4" /> Accept
                    </button>
                  </form>
                  <form action={rejectApplication} className="flex-1 md:flex-none">
                    <input type="hidden" name="application_id" value={task.id} />
                    <button className="w-full flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-white border border-slate-200 text-red-600 text-sm font-bold hover:bg-red-50 hover:border-red-200 transition-all active:scale-95">
                      <X className="w-4 h-4" /> Reject
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
