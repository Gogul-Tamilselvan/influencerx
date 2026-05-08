import { requireAdmin } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { approveCreator, rejectCreator } from "@/app/actions";
import { TopBar } from "@/app/components";
import { 
  MapPin, Mail, Phone, Calendar, 
  TrendingUp, IndianRupee, Briefcase, CheckCircle, 
  XCircle, Clock, ChevronLeft, ExternalLink,
  Award, Activity, Star
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 30;

export default async function CreatorPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createServerSupabase();

  // Fetch creator profile
  const { data: creator } = await supabase
    .from("users")
    .select("*")
    .eq("id", id)
    .single();

  if (!creator || creator.role !== 'creator') notFound();

  // Fetch creator's campaign history
  const { data: applications } = await supabase
    .from("applications")
    .select("*, campaign:campaigns(title, brand_name, budget)")
    .eq("creator_id", id)
    .order("created_at", { ascending: false });

  const stats = {
    total: applications?.length ?? 0,
    active: applications?.filter(a => a.status === 'active' || a.status === 'submitted' || a.status === 'resubmitted').length ?? 0,
    completed: applications?.filter(a => a.status === 'completed').length ?? 0,
    totalEarned: applications?.filter(a => a.status === 'paid' || a.status === 'completed')
      .reduce((acc, a) => acc + Number((a.campaign as any)?.budget ?? 0), 0) ?? 0,
  };

  return (
    <>
      <TopBar title="Creator Preview" subtitle={creator.name} />
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">
        
        <Link href="/admin/creators" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to All Creators
        </Link>

        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Creator Intelligence View</h2>
          <p className="text-slate-500 mt-1">Audit profile quality, verify account readiness, and review campaign performance history.</p>
        </section>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Column: Profile Card */}
          <div className="lg:w-[400px] shrink-0 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center relative overflow-hidden shadow-sm">
              <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-blue-600 to-indigo-700 opacity-10" />
              
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-24 h-24 rounded-3xl bg-blue-600 text-white flex items-center justify-center font-black text-3xl shadow-xl shadow-blue-200 mb-4 border-4 border-white">
                  {creator.name.charAt(0).toUpperCase()}
                </div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">{creator.name}</h1>
                <p className="text-blue-600 font-bold mt-1 uppercase tracking-widest text-[10px] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                  {creator.niche}
                </p>
                
                <div className="flex items-center gap-2 mt-4">
                  <span className={`badge badge-${creator.status} !px-4 !py-1`}>
                    {creator.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-slate-100">
                <div className="text-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Followers</p>
                  <p className="text-lg font-black text-slate-900 flex items-center justify-center gap-1">
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    {Number(creator.followers_count).toLocaleString()}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Rate / Reel</p>
                  <p className="text-lg font-black text-slate-900 flex items-center justify-center gap-1">
                    <IndianRupee className="w-3.5 h-3.5 text-blue-600" />
                    {Number(creator.price_per_reel ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Contact & Location</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</p>
                    <p className="text-sm font-bold text-slate-900">{creator.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</p>
                    <p className="text-sm font-bold text-slate-900">{creator.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Location</p>
                    <p className="text-sm font-bold text-slate-900">{creator.location}</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-50">
                  <Link href={creator.instagram_link} target="_blank" className="flex items-center justify-between p-4 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
                    <span className="flex items-center gap-2">
                       Instagram Profile
                    </span>
                    <ExternalLink className="w-4 h-4 opacity-50" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Admin Actions */}
            {creator.status === 'pending' && (
              <div className="rounded-2xl p-6 bg-blue-50 border border-blue-100 space-y-3">
                <p className="text-xs font-bold text-blue-700 mb-2 uppercase tracking-widest text-center">Take Action</p>
                <form action={approveCreator}>
                  <input type="hidden" name="creator_id" value={creator.id} />
                  <button className="w-full py-3 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all">
                    Approve Creator
                  </button>
                </form>
                <form action={rejectCreator}>
                  <input type="hidden" name="creator_id" value={creator.id} />
                  <button className="w-full py-3 rounded-2xl bg-white border border-red-200 text-red-600 font-bold hover:bg-red-50 transition-all">
                    Reject Application
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right Column: Performance & History */}
          <div className="flex-1 space-y-8">
            
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
                  <Star className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900">{stats.completed}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Completed</p>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
                  <Activity className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900">{stats.active}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ongoing</p>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center shrink-0">
                  <IndianRupee className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900">₹{stats.totalEarned.toLocaleString()}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Earned</p>
                </div>
              </div>
            </div>

            {/* Campaign History */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-8 border-b border-slate-100">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  Campaign History
                </h3>
              </div>
              <div className="divide-y divide-slate-100">
                {applications?.length === 0 ? (
                  <div className="p-16 text-center">
                    <Activity className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 font-medium">No campaign participation yet.</p>
                  </div>
                ) : (
                  applications?.map((app) => (
                    <div key={app.id} className="p-8 hover:bg-slate-50/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200">
                          <Award className="w-6 h-6 text-slate-400" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-lg leading-tight">{(app.campaign as any)?.title}</p>
                          <p className="text-sm font-bold text-blue-600 mt-1">{(app.campaign as any)?.brand_name}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs font-medium text-slate-400">
                            <span className="flex items-center gap-1"><IndianRupee className="w-3 h-3" /> ₹{Number((app.campaign as any)?.budget ?? 0).toLocaleString()}</span>
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(app.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`badge badge-${app.status} !text-[10px] !px-4 !py-1.5`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </main>
    </>
  );
}
