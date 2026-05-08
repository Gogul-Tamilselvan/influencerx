import { requireAdmin } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { closeCampaign } from "@/app/actions";
import { 
  Megaphone, 
  Calendar, 
  IndianRupee, 
  Target, 
  Users, 
  CheckCircle2, 
  Clock, 
  ExternalLink,
  ChevronLeft,
  ArrowRight,
  ClipboardList,
  AlertCircle,
  Award,
  X,
  Check,
  Activity,
  Briefcase,
  Wallet
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ApplicationReviewClient from "./ApplicationReviewClient";

export const revalidate = 30;

interface ApplicationWithCreator {
  id: string;
  status: string;
  post_link: string | null;
  caption: string | null;
  review_feedback: string | null;
  submission_images: string[] | null;
  created_at: string;
  creator: {
    name: string;
    instagram_link: string;
    followers_count: number;
    niche: string;
    location: string;
  };
}

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createAdminSupabase();

  // Fetch campaign details
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", id)
    .single();

  if (!campaign) notFound();

  // Fetch applications for this campaign
  const { data: applications } = await supabase
    .from("applications")
    .select(`
      id, 
      status, 
      post_link, 
      caption, 
      review_feedback, 
      submission_images,
      created_at,
      creator:users!applications_creator_id_fkey(name, instagram_link, followers_count, niche, location, price_per_reel),
      payments(amount, payment_status)
    `)
    .eq("campaign_id", id)
    .order("created_at", { ascending: false });

  const safeApps = (applications ?? []) as unknown as ApplicationWithCreator[];

  const stats = {
    total: safeApps.length,
    new: safeApps.filter(a => a.status === 'applied').length,
    rejected: safeApps.filter(a => a.status === 'rejected').length,
    processing: safeApps.filter(a => ['active', 'submitted', 'resubmitted', 'approved', 'paid'].includes(a.status)).length,
    completed: safeApps.filter(a => a.status === 'completed').length,
  };

  const confirmedPayouts = safeApps.reduce((acc, app) => {
    const payment = (app as any).payments?.[0];
    if (payment?.payment_status === 'paid') return acc + Number(payment.amount);
    return acc;
  }, 0);
  
  // Margin = Brand Budget - Creator Budget (what we set per campaign)
  const creatorBudget = campaign.creator_budget ? Number(campaign.creator_budget) : null;
  const estimatedMargin = creatorBudget !== null 
    ? Number(campaign.budget) - creatorBudget 
    : Number(campaign.budget) - confirmedPayouts;

  return (
    <>
      <main className="p-6 md:p-10 space-y-8 bg-[#f8fafc] min-h-screen">
        
        <Link href="/admin/campaigns" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to All Campaigns
        </Link>

        {/* Premium Command Center Header */}
        <section className="relative overflow-hidden rounded-[2rem] bg-slate-900 text-white shadow-2xl shadow-slate-200 border border-slate-800">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 via-purple-500/10 to-transparent"></div>
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="relative p-8 lg:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl">
                <div className="flex items-center flex-wrap gap-3 mb-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-indigo-300 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
                    <Activity className="w-3.5 h-3.5" /> Campaign Command
                  </div>
                  <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 ${campaign.status === 'open' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${campaign.status === 'open' ? 'bg-indigo-400 animate-pulse' : 'bg-slate-500'}`}></span>
                    {campaign.status}
                  </span>
                  <span className="text-slate-400 font-medium text-[10px] uppercase tracking-widest font-mono bg-black/20 border border-white/5 px-2.5 py-1 rounded-md">
                    ID: {campaign.id.slice(0, 8)}
                  </span>
                </div>
                
                <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-3 leading-tight">
                  {campaign.title}
                </h1>
                <p className="text-indigo-300 text-lg md:text-xl font-bold flex items-center gap-2">
                  <Target className="w-5 h-5" /> {campaign.brand_name}
                </p>
              </div>

              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                <div className="px-6 py-5 rounded-2xl border backdrop-blur-md min-w-[150px] bg-white/5 border-white/10">
                  <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Briefcase className="w-3 h-3" /> Brand Budget</p>
                  <p className="text-3xl font-black text-emerald-400">₹{Number(campaign.budget).toLocaleString()}</p>
                </div>
                <div className="px-6 py-5 rounded-2xl border backdrop-blur-md min-w-[150px] bg-white/5 border-white/10">
                  <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1 flex items-center gap-1.5"><IndianRupee className="w-3 h-3" /> Creator Payout</p>
                  <p className="text-3xl font-black text-amber-400">₹{campaign.creator_budget ? Number(campaign.creator_budget).toLocaleString() : '—'}</p>
                </div>
                <div className="px-6 py-5 rounded-2xl border backdrop-blur-md min-w-[150px] bg-white/5 border-white/10">
                  <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Wallet className="w-3 h-3" /> Margin</p>
                  <p className="text-3xl font-black text-indigo-300">₹{estimatedMargin.toLocaleString()}</p>
                </div>
                <div className="px-6 py-5 rounded-2xl border backdrop-blur-md min-w-[150px] bg-white/5 border-white/10">
                  <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Deadline</p>
                  <p className="text-xl font-black text-white mt-2">{new Date(campaign.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
              <div className="bg-white border border-slate-200 rounded-[1.5rem] p-8 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-sm shadow-emerald-100/50">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                    Deliverables
                  </h3>
                  <p className="text-sm font-medium text-slate-700 leading-relaxed whitespace-pre-wrap">{campaign.deliverables}</p>
                </div>
              </div>
              
              <div className="bg-white border border-slate-200 rounded-[1.5rem] p-8 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm shadow-indigo-100/50">
                      <ClipboardList className="w-4 h-4" />
                    </span>
                    Requirements
                  </h3>
                  <p className="text-sm font-medium text-slate-700 leading-relaxed whitespace-pre-wrap">{campaign.requirements}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[1.5rem] p-8 bg-slate-900 text-white border border-slate-800 shadow-xl shadow-slate-200 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-500"></div>
              <div className="relative z-10">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-indigo-400" />
                  Pipeline Stats
                </h3>
                <div className="space-y-5">
                  <div className="flex justify-between items-center group/stat">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover/stat:text-white transition-colors">New Application</p>
                    <p className="text-2xl font-black text-white">{stats.new}</p>
                  </div>
                  <div className="flex justify-between items-center group/stat">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover/stat:text-white transition-colors">Rejected</p>
                    <p className="text-2xl font-black text-slate-500">{stats.rejected}</p>
                  </div>
                  <div className="flex justify-between items-center group/stat">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover/stat:text-white transition-colors">Processing</p>
                    <p className="text-2xl font-black text-indigo-400">{stats.processing}</p>
                  </div>
                  <div className="pt-5 border-t border-white/10 flex justify-between items-center group/stat">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover/stat:text-white transition-colors">Completed</p>
                    <p className="text-2xl font-black text-emerald-400">{stats.completed}</p>
                  </div>
                  <div className="pt-2 flex justify-between items-center group/stat">
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Goal Progress</p>
                     <p className="text-sm font-bold text-slate-300 bg-white/5 px-2 py-0.5 rounded border border-white/5">{stats.completed} / {stats.total}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-[1.5rem] p-6 shadow-sm">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                Quick Actions
              </h3>
                <Link 
                  href={`/admin/campaigns/${id}/edit`}
                  className="w-full text-left p-3.5 rounded-xl hover:bg-slate-50 transition-colors border border-slate-100 flex items-center justify-between group"
                >
                  <span className="text-xs font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Edit Campaign</span>
                  <ChevronLeft className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-slate-600 transition-all rotate-180" />
                </Link>
                <form action={closeCampaign}>
                  <input type="hidden" name="campaign_id" value={id} />
                  <button 
                    type="submit"
                    className="w-full text-left p-3.5 rounded-xl hover:bg-red-50 transition-colors border border-slate-100 flex items-center justify-between group"
                  >
                    <span className="text-xs font-bold text-red-600 group-hover:text-red-700 transition-colors">Close Campaign</span>
                    <ChevronLeft className="w-4 h-4 text-red-400 group-hover:translate-x-1 group-hover:text-red-600 transition-all rotate-180" />
                  </button>
                </form>
            </div>
          </div>
        </div>

        {/* Applications Review Section */}
        <ApplicationReviewClient 
          applications={safeApps} 
          campaignId={id} 
          campaignBudget={Number(campaign.budget)}
          campaignCreatorBudget={campaign.creator_budget ? Number(campaign.creator_budget) : null}
        />

      </main>
    </>
  );
}
