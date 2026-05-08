"use client";

import { useState, useMemo, useEffect } from "react";
import { 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  Target, 
  ClipboardList, 
  Check, 
  X, 
  IndianRupee, 
  Award, 
  AlertCircle,
  ChevronDown
} from "lucide-react";
import Link from "next/link";
import { 
  acceptApplication, 
  rejectApplication, 
  reviewSubmission, 
  markPaymentPaid, 
  completeTask 
} from "@/app/actions";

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
    price_per_reel?: number | null;
  };
  payments?: { amount: number; payment_status: string }[] | null;
}

export default function ApplicationReviewClient({ 
  applications, 
  campaignId, 
  campaignBudget,
  campaignCreatorBudget
}: { 
  applications: ApplicationWithCreator[];
  campaignId: string;
  campaignBudget: number;
  campaignCreatorBudget: number | null;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredApps = useMemo(() => {
    return applications.filter(app => {
      const matchesSearch = app.creator.name.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const statuses = [
    { id: "all", label: "All Apps" },
    { id: "applied", label: "New" },
    { id: "active", label: "Active" },
    { id: "submitted", label: "Review" },
    { id: "approved", label: "Payout" },
    { id: "paid", label: "Paid" },
    { id: "completed", label: "Success" },
    { id: "rejected", label: "Rejected" },
  ];

  return (
    <div className="space-y-8">
      {/* Search and Filters Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Review Applications</h2>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search creator name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all w-full md:w-64 shadow-sm"
            />
          </div>

          {/* Status Pills */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100/50 border border-slate-200 rounded-xl overflow-x-auto scrollbar-hide max-w-full">
            {statuses.map((s) => (
              <button
                key={s.id}
                onClick={() => setStatusFilter(s.id)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  statusFilter === s.id 
                    ? "bg-white text-indigo-600 shadow-sm border border-slate-200" 
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="grid grid-cols-1 gap-6">
        {filteredApps.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-[2rem] p-16 text-center">
            <ClipboardList className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">No applications found</p>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or search term.</p>
          </div>
        ) : filteredApps.map(app => (
          <div key={app.id} className={`group relative bg-white border rounded-[1.5rem] p-6 lg:p-8 transition-all duration-300 hover:shadow-xl overflow-hidden ${
            app.status === 'submitted' || app.status === 'resubmitted' ? 'border-purple-200 hover:shadow-purple-500/10' : 'border-slate-200 hover:border-indigo-300 hover:shadow-indigo-500/10'
          }`}>
            {/* Background Decorative Gradient (matching the previous design) */}
            {app.status === 'applied' && <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-bl-full -z-0 group-hover:scale-125 transition-transform duration-700"></div>}
            {app.status === 'active' && <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/5 to-orange-500/5 rounded-bl-full -z-0 group-hover:scale-125 transition-transform duration-700"></div>}
            {(app.status === 'submitted' || app.status === 'resubmitted') && <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-bl-full -z-0 group-hover:scale-125 transition-transform duration-700"></div>}
            {(app.status === 'approved' || app.status === 'completed') && <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 rounded-bl-full -z-0 group-hover:scale-125 transition-transform duration-700"></div>}
            {app.status === 'rejected' && <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-500/5 to-rose-500/5 rounded-bl-full -z-0 group-hover:scale-125 transition-transform duration-700"></div>}

            <div className="relative z-10 flex flex-col lg:flex-row gap-8 lg:gap-10">
              {/* Creator Info Column */}
              <div className="lg:w-[320px] shrink-0 flex flex-col">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-black text-xl shadow-sm shadow-indigo-200">
                    {app.creator.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-lg leading-tight group-hover:text-indigo-600 transition-colors">{app.creator.name}</h4>
                    <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                      {app.creator.niche}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-3 bg-slate-50/80 rounded-2xl p-4 border border-slate-100 mb-5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-400 flex items-center gap-2"><Target className="w-3.5 h-3.5" /> Followers</span>
                    <span className="text-slate-700">{app.creator.followers_count.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-400 flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> Applied</span>
                    <span className="text-slate-700">
                      {mounted ? new Date(app.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Loading...'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-400 flex items-center gap-2"><IndianRupee className="w-3.5 h-3.5" /> Rate</span>
                    <span className="text-emerald-600">
                      {app.creator.price_per_reel ? `₹${app.creator.price_per_reel.toLocaleString()}` : 'Not Set'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <Link href={app.creator.instagram_link} target="_blank" className="flex items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:underline">
                      <ExternalLink className="w-3.5 h-3.5" /> View Instagram Profile
                    </Link>
                  </div>
                </div>

                <div className="mt-auto">
                  <span className={`inline-flex px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full ${
                    app.status === 'applied' ? 'bg-blue-50 text-blue-600 border border-blue-100 shadow-sm shadow-blue-50' :
                    app.status === 'active' ? 'bg-amber-50 text-amber-600 border border-amber-100 shadow-sm shadow-amber-50' :
                    (app.status === 'submitted' || app.status === 'resubmitted') ? 'bg-purple-50 text-purple-600 border border-purple-100 shadow-sm shadow-purple-50' :
                    app.status === 'approved' || app.status === 'paid' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm shadow-emerald-50' :
                    app.status === 'completed' ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm shadow-slate-200' :
                    'bg-red-50 text-red-600 border border-red-100 shadow-sm shadow-red-50'
                  }`}>
                    {app.status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse mr-1.5 self-center"></span>}
                    {app.status}
                  </span>
                </div>
              </div>

              {/* Submission Content / Review Action Column */}
              <div className="flex-1 min-w-0 lg:border-l lg:border-slate-100 lg:pl-10 flex flex-col justify-center py-2">
                
                {app.status === 'applied' && (
                  <div className="space-y-6">
                    <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-100/50 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                        <ClipboardList className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="text-sm font-bold text-slate-900 mb-1">Application Received</h5>
                        <p className="text-xs font-medium text-slate-500 leading-relaxed">Review the creator's profile, niche, and follower count to determine if they are a good fit for this campaign.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <form action={acceptApplication} className="flex-1">
                        <input type="hidden" name="application_id" value={app.id} />
                        <input type="hidden" name="campaign_id" value={campaignId} />
                        <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white font-bold py-3 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/20 transition-all active:scale-95">
                          <Check className="w-4 h-4" /> Accept Application
                        </button>
                      </form>
                      <form action={rejectApplication} className="flex-1">
                        <input type="hidden" name="application_id" value={app.id} />
                        <input type="hidden" name="campaign_id" value={campaignId} />
                        <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold py-3 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all active:scale-95">
                          <X className="w-4 h-4" /> Reject
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {(app.status === 'submitted' || app.status === 'resubmitted') && (
                  <div className="space-y-6">
                    <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 md:p-6 space-y-5">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <ClipboardList className="w-3.5 h-3.5 text-purple-500" /> Deliverable Submission
                        </h5>
                        {app.post_link && (
                          <Link href={app.post_link} target="_blank" className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">
                            View Post/Reel <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                      
                      {app.caption && (
                        <div className="relative">
                          <span className="absolute -top-3 -left-2 text-4xl text-slate-200 font-serif">"</span>
                          <p className="text-sm font-medium text-slate-700 pl-4 italic leading-relaxed relative z-10">
                            {app.caption}
                          </p>
                        </div>
                      )}

                      {app.submission_images && app.submission_images.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                          {app.submission_images.map((img, i) => (
                            <Link key={i} href={img} target="_blank" className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group shadow-sm">
                              <img src={img} alt={`Proof ${i+1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                <ExternalLink className="w-5 h-5 text-white" />
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    <form action={reviewSubmission} className="flex flex-col gap-4">
                      <input type="hidden" name="application_id" value={app.id} />
                      <input type="hidden" name="campaign_id" value={campaignId} />
                      <textarea 
                        name="feedback" 
                        className="app-input !py-3 !bg-white border-slate-200 focus:border-purple-300 focus:ring-purple-500/20 text-sm w-full min-h-[60px] resize-none rounded-xl" 
                        placeholder="Add feedback for the creator... (Required for rejection)"
                      />
                      <div className="flex gap-3">
                        <button name="decision" value="approved" className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 text-white font-bold py-3 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all active:scale-95">
                          <CheckCircle2 className="w-5 h-5" /> Approve Submission
                        </button>
                        <button name="decision" value="rejected" className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold py-3 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all active:scale-95">
                          <X className="w-5 h-5" /> Request Changes / Reject
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {app.status === 'approved' && (() => {
                  const payoutAmt = campaignCreatorBudget ?? app.creator.price_per_reel;
                  return (
                    <div className="space-y-6">
                      <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h5 className="text-sm font-bold text-slate-900 mb-1">Submission Approved — Payout Pending</h5>
                          <p className="text-xs font-medium text-slate-600 leading-relaxed">
                            Creator is waiting for payment of{" "}
                            <strong className="text-emerald-700">
                              {payoutAmt ? `₹${Number(payoutAmt).toLocaleString()}` : 'an amount'}
                            </strong>.
                          </p>
                        </div>
                      </div>
                      <form action={markPaymentPaid} className="flex flex-col md:flex-row gap-3">
                        <input type="hidden" name="application_id" value={app.id} />
                        <input type="hidden" name="campaign_id" value={campaignId} />
                        <div className="relative flex-1">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</span>
                          <input name="amount" type="number" className="app-input !bg-white !pl-8 rounded-xl border-slate-200" placeholder="Amount paid" required defaultValue={payoutAmt ?? ''} />
                        </div>
                        <input name="transaction_reference" className="app-input flex-[1.5] !bg-white rounded-xl border-slate-200" placeholder="Transaction Ref / UPI ID" required />
                        <button className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white font-bold px-6 py-2.5 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all active:scale-95">
                          <IndianRupee className="w-4 h-4" /> Confirm Payment
                        </button>
                      </form>
                    </div>
                  );
                })()}

                {app.status === 'paid' && (() => {
                  const payment = Array.isArray(app.payments) ? app.payments[0] : app.payments;
                  return (
                    <div className="space-y-6">
                      <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                          <IndianRupee className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-4">
                            <h5 className="text-sm font-bold text-slate-900">Payment Sent</h5>
                            {payment?.amount && (
                              <span className="text-lg font-black text-emerald-700">₹{Number(payment.amount).toLocaleString()}</span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">Payment has been marked as paid. Close this task once you've confirmed the creator's metrics.</p>
                        </div>
                      </div>
                      <form action={completeTask} className="flex flex-col md:flex-row gap-3">
                        <input type="hidden" name="application_id" value={app.id} />
                        <input type="hidden" name="campaign_id" value={campaignId} />
                        <input name="success_metrics" className="app-input flex-[2] !bg-white rounded-xl border-slate-200" placeholder="E.g. 50k views, 2k likes, great engagement" required />
                        <button className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white font-bold px-6 py-2.5 hover:bg-black shadow-lg shadow-slate-900/20 transition-all active:scale-95">
                          <Award className="w-4 h-4 text-emerald-400" /> Complete Task
                        </button>
                      </form>
                    </div>
                  );
                })()}

                {app.status === 'completed' && (() => {
                  const payment = Array.isArray(app.payments) ? app.payments[0] : app.payments;
                  return (
                    <div className="w-full h-full min-h-[160px] p-8 rounded-[1.5rem] bg-gradient-to-br from-emerald-50 to-teal-50/30 border border-emerald-100/50 flex flex-col items-center justify-center text-center">
                      <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                        <Award className="w-7 h-7 text-emerald-600" />
                      </div>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">Campaign Success</p>
                      {payment?.amount && (
                        <p className="text-2xl font-black text-emerald-700 mb-1">₹{Number(payment.amount).toLocaleString()} <span className="text-sm font-bold text-emerald-600">paid</span></p>
                      )}
                      <p className="text-sm text-slate-600 font-medium">This collaboration was successfully completed.</p>
                    </div>
                  );
                })()}

                {app.status === 'rejected' && (
                  <div className="w-full h-full min-h-[160px] p-8 rounded-[1.5rem] bg-rose-50/50 border border-rose-100/50 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center mb-4">
                      <X className="w-6 h-6 text-rose-600" />
                    </div>
                    <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-2">Application Rejected</p>
                    {app.review_feedback && (
                      <p className="text-xs text-rose-600/80 font-medium max-w-sm mt-1 italic">"{app.review_feedback}"</p>
                    )}
                  </div>
                )}

                {app.status === 'active' && (
                  <div className="w-full h-full min-h-[160px] p-8 rounded-[1.5rem] bg-slate-50/50 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center group-hover:border-amber-200 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mb-4">
                      <Clock className="w-6 h-6 text-amber-500 animate-pulse" />
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover:text-amber-600 transition-colors">In Progress</p>
                    <p className="text-sm text-slate-500 font-medium group-hover:text-slate-700 transition-colors">Waiting for creator to submit deliverables.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
