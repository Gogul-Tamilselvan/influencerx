"use client";

import { useState } from "react";
import Link from "next/link";
import { Briefcase, IndianRupee, Calendar, CheckCircle2, ArrowRight, Clock3, Filter, Hourglass, BadgeCheck } from "lucide-react";

export default function CampaignListClient({ campaigns, userApplications, profile }: { campaigns: any[], userApplications: any[], profile: any }) {
  const [filter, setFilter] = useState<"all" | "open" | "applied" | "completed">("open");

  const appMap = new Map(userApplications?.map(a => [a.campaign_id, a]));

  const filteredCampaigns = campaigns.filter(c => {
    const app = appMap.get(c.id);
    if (filter === "open") return c.status === "open" && !app;
    if (filter === "applied") return app && app.status !== "completed" && app.status !== "paid";
    if (filter === "completed") return app && (app.status === "completed" || app.status === "paid");
    return true; // all
  });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 mr-2 text-slate-500">
          <Filter className="w-4 h-4" />
          <span className="text-sm font-bold">Filter:</span>
        </div>
        {[
          { id: "all", label: "All Campaigns" },
          { id: "open", label: "Open To Apply" },
          { id: "applied", label: "My Applications" },
          { id: "completed", label: "Completed" }
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as any)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors border ${
              filter === f.id 
                ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200" 
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filteredCampaigns.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center shadow-sm">
          <div className="text-blue-600 mx-auto mb-4 flex justify-center">
            <Briefcase className="w-12 h-12" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No Campaigns Found</h3>
          <p className="text-slate-500">Try changing your filters to see more opportunities.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCampaigns.map((campaign) => {
            const app = appMap.get(campaign.id);
            const isApplied = !!app;
            const isCompleted = app && (app.status === "completed" || app.status === "paid");

            // Extract payment info
            const payment = isCompleted && app.payments
              ? (Array.isArray(app.payments) ? app.payments[0] : app.payments)
              : null;
            const isPaid = payment?.payment_status === "paid";

            return (
              <article key={campaign.id} className={`bg-white rounded-3xl border shadow-sm overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md group flex flex-col ${
                isCompleted ? "border-emerald-200" : isApplied ? "border-blue-200" : "border-slate-200"
              }`}>
                <div className="p-6 border-b border-slate-100 flex-1 relative">
                  {isCompleted ? (
                    isPaid ? (
                      <div className="absolute top-6 right-6 flex items-center gap-1.5 py-1 px-3 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                        <BadgeCheck className="w-3 h-3" /> Payment Received
                      </div>
                    ) : (
                      <div className="absolute top-6 right-6 flex items-center gap-1.5 py-1 px-3 rounded-full bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                        <Hourglass className="w-3 h-3" /> Awaiting Payment
                      </div>
                    )
                  ) : isApplied ? (
                    <div className="absolute top-6 right-6 flex items-center gap-1.5 py-1 px-3 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider shadow-lg shadow-blue-200">
                      <CheckCircle2 className="w-3 h-3" /> Applied
                    </div>
                  ) : null}

                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                      {campaign.brand_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 leading-tight">{campaign.brand_name}</h3>
                      <p className="text-xs text-slate-500 font-medium">{new Date(campaign.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  </div>
                  
                  <h4 className="text-lg font-bold text-slate-900 mb-3 pr-24">{campaign.title}</h4>
                  <p className="text-sm text-slate-600 line-clamp-3 mb-4 leading-relaxed min-h-[60px]">{campaign.requirements}</p>

                  <div className={`grid gap-2 mt-auto ${isCompleted ? 'grid-cols-3' : 'grid-cols-2'}`}>
                    {isCompleted ? (
                      <>
                        {/* Earnings / payout */}
                        <div className={`rounded-xl border p-2 text-center ${
                          isPaid ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"
                        }`}>
                          <p className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 ${
                            isPaid ? "text-emerald-600" : "text-amber-600"
                          }`}>{isPaid ? "Paid" : "Payout"}</p>
                          <p className={`font-extrabold text-xs ${
                            isPaid ? "text-emerald-700" : "text-amber-700"
                          }`}>
                            {payment?.amount
                              ? `₹${Number(payment.amount).toLocaleString()}`
                              : campaign.creator_budget
                                ? `₹${Number(campaign.creator_budget).toLocaleString()}`
                                : profile.price_per_reel
                                  ? `₹${Number(profile.price_per_reel).toLocaleString()}`
                                  : "Variable"}
                          </p>
                        </div>

                        {/* Payment status chip */}
                        <div className={`rounded-xl border p-2 text-center ${
                          isPaid ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"
                        }`}>
                          <p className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 ${
                            isPaid ? "text-emerald-600" : "text-amber-600"
                          }`}>Payment</p>
                          <p className={`font-extrabold text-xs flex items-center justify-center gap-1 ${
                            isPaid ? "text-emerald-700" : "text-amber-700"
                          }`}>
                            {isPaid
                              ? <><BadgeCheck className="w-3 h-3" /> Completed</>
                              : <><Hourglass className="w-3 h-3" /> Pending</>}
                          </p>
                        </div>

                        {/* Deadline */}
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-center">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Deadline</p>
                          <p className="font-bold text-slate-900 text-xs">{new Date(campaign.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 inline-flex items-center gap-1">
                            <IndianRupee className="w-3 h-3 text-emerald-600" /> Expected Payout
                          </p>
                          <p className="font-bold text-slate-900 text-sm">
                            {campaign.creator_budget 
                              ? `₹${Number(campaign.creator_budget).toLocaleString()}`
                              : profile.price_per_reel 
                                ? `₹${Number(profile.price_per_reel).toLocaleString()}` 
                                : "Contact admin"}
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-amber-600" /> {isApplied ? "Applied On" : "Deadline"}
                          </p>
                          <p className="font-bold text-slate-900 text-sm">{new Date(isApplied ? app.created_at : campaign.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="p-4 bg-slate-50/60">
                  <Link
                    href={`/dashboard/campaigns/${campaign.id}`}
                    className={`w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                      isCompleted && isPaid
                        ? "bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        : isCompleted
                        ? "bg-white border border-amber-300 text-amber-700 hover:bg-amber-50"
                        : isApplied
                        ? "bg-white border border-blue-600 text-blue-600 hover:bg-blue-50"
                        : "bg-white border border-slate-200 text-slate-900 hover:border-blue-600 hover:text-blue-600"
                    }`}
                  >
                    {isCompleted && isPaid
                      ? "View Completed Task"
                      : isCompleted
                      ? "View Task (Payment Pending)"
                      : isApplied
                      ? "View Application"
                      : "View Details"}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
