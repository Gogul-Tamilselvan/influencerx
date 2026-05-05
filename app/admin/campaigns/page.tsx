import { requireAdmin } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createCampaign } from "@/app/actions";
import { TopBar } from "@/app/components";
import { PlusCircle, Megaphone, Calendar, DollarSign, Tag, ArrowRight, Users, Clock, XCircle, Activity } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CampaignsPage() {
  await requireAdmin();
  const supabase = await createAdminSupabase();
  
  // Fetch campaigns with their application status counts
  const { data: campaigns } = await supabase
    .from("campaigns")
    .select(`
      *,
      applications ( status )
    `)
    .order("created_at", { ascending: false })
    .limit(30);

  const campaignsWithStats = (campaigns ?? []).map(c => {
    const apps = (c.applications as any[]) ?? [];
    return {
      ...c,
      stats: {
        new: apps.filter(a => a.status === 'applied').length,
        rejected: apps.filter(a => a.status === 'rejected').length,
        processing: apps.filter(a => ['active', 'submitted', 'resubmitted', 'approved', 'paid'].includes(a.status)).length,
        completed: apps.filter(a => a.status === 'completed').length
      }
    };
  });

  return (
    <>
      <main className="p-6 md:p-10 space-y-8 bg-[#f8fafc] min-h-screen">
        {/* Premium Header Section */}
        <section className="relative overflow-hidden rounded-[2rem] bg-slate-900 text-white shadow-2xl shadow-slate-200 border border-slate-800">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-indigo-500/10 to-transparent"></div>
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/20 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="relative p-8 lg:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-blue-300 text-xs font-bold uppercase tracking-widest mb-5 backdrop-blur-md">
                  <Megaphone className="w-3.5 h-3.5" /> Campaign Command
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
                  Campaign Operations
                </h2>
                <p className="text-slate-400 text-base md:text-lg leading-relaxed font-medium">
                  Launch brand campaigns, monitor pipeline health, and review applications to assign the right creators to the right tasks.
                </p>
                <div className="mt-8">
                  <Link href="/admin/campaigns/new" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 text-white font-black text-sm hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95 border border-blue-500">
                    <PlusCircle className="w-5 h-5" /> Launch New Campaign
                  </Link>
                </div>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {[
                  { label: "Total Campaigns", value: campaignsWithStats.length, color: "text-white", bg: "bg-white/5 border-white/10" },
                  { label: "Open / Live", value: campaignsWithStats.filter((c) => c.status === "open").length, color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/20" },
                  { label: "New Apps", value: campaignsWithStats.reduce((acc, c) => acc + c.stats.new, 0), color: "text-amber-400", bg: "bg-amber-400/10 border-amber-400/20" },
                ].map((stat) => (
                  <div key={stat.label} className={`px-6 py-5 rounded-2xl border backdrop-blur-md min-w-[140px] ${stat.bg}`}>
                    <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Live Campaigns List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-2 px-1">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest text-xs">
              <Activity className="w-4 h-4 text-blue-600" />
              Live Campaigns Portfolio
            </h2>
            <span className="text-xs font-bold text-slate-500 bg-slate-200/50 px-3 py-1 rounded-full">{campaignsWithStats.length} Total</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaignsWithStats.length === 0 ? (
              <div className="col-span-full bg-white border border-dashed border-slate-300 rounded-[2rem] p-24 text-center shadow-sm">
                <Megaphone className="w-16 h-16 text-slate-200 mx-auto mb-5" />
                <h3 className="text-xl font-bold text-slate-700 mb-2">No campaigns found</h3>
                <p className="text-slate-500 font-medium mb-6">Create your first brand campaign to get started.</p>
                <Link href="/admin/campaigns/new" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition-all">
                  <PlusCircle className="w-4 h-4" /> Create Campaign
                </Link>
              </div>
            ) : campaignsWithStats.map((c) => (
              <Link 
                href={`/admin/campaigns/${c.id}`}
                key={c.id} 
                className="group relative bg-white border border-slate-200 rounded-[1.5rem] p-6 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col h-full overflow-hidden"
              >
                {/* Background decorative element */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-bl-full -z-0 group-hover:scale-125 transition-transform duration-700"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-5">
                    <span className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 ${c.status === 'open' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm shadow-indigo-100' : 'bg-slate-50 text-slate-500 border border-slate-200'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${c.status === 'open' ? 'bg-indigo-500 animate-pulse' : 'bg-slate-400'}`}></span>
                      {c.status}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 bg-slate-50 border border-slate-100 px-2.5 py-1.5 rounded-lg">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(c.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight mb-3 pr-8 line-clamp-2">{c.title}</h3>
                  
                  <div className="flex items-center justify-between mb-8">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center text-slate-400">
                        <Tag className="w-3.5 h-3.5" />
                      </span>
                      {c.brand_name}
                    </p>
                    <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg text-xs font-black tracking-wide shadow-sm shadow-emerald-100">
                      ₹{Number(c.budget).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="mt-auto grid grid-cols-3 gap-2 bg-slate-50/80 rounded-2xl p-2 border border-slate-100">
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl group-hover:bg-white transition-colors duration-300">
                      <p className="text-2xl font-black text-indigo-600">{c.stats.new}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">New</p>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl group-hover:bg-white transition-colors duration-300">
                      <p className="text-2xl font-black text-slate-400">{c.stats.rejected}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Rejected</p>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white shadow-sm border border-slate-100 group-hover:border-indigo-100 transition-colors duration-300">
                      <p className="text-2xl font-black text-emerald-500">{c.stats.processing}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Active</p>
                    </div>
                  </div>
                </div>

                <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm shadow-indigo-100">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
