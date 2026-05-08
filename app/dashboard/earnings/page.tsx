import { TopBar } from "@/app/components";
import { requireCreator } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { IndianRupee, CheckCircle2, Clock, Wallet, TrendingUp, Hourglass } from "lucide-react";

export const revalidate = 60;

export default async function EarningsPage() {
  const profile = await requireCreator();
  const supabase = await createServerSupabase();

  const [{ data: paymentsData }, { data: approvedApps }] = await Promise.all([
    supabase.from("payments")
      .select("id, amount, payment_status, created_at, applications!inner(creator_id, campaign:campaigns(title, brand_name))")
      .eq("applications.creator_id", profile.id)
      .order("created_at", { ascending: false }),

    // Applications whose submission was approved but payment not yet sent
    supabase.from("applications")
      .select("id, status, updated_at, campaign:campaigns(title, brand_name, creator_budget)")
      .eq("creator_id", profile.id)
      .eq("status", "approved")
      .order("updated_at", { ascending: false }),
  ]);

  const totalReceived = paymentsData?.filter(p => p.payment_status === 'paid').reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;

  // Pending = payment records still pending + approved apps (no payment created yet)
  const paymentPending = paymentsData?.filter(p => p.payment_status === 'pending').reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;
  const approvedPending = (approvedApps ?? []).reduce((sum: number, app: any) => {
    const campaign = Array.isArray(app.campaign) ? app.campaign[0] : app.campaign;
    const amt = campaign?.creator_budget ?? profile.price_per_reel ?? 0;
    return sum + Number(amt);
  }, 0);
  const totalPending = paymentPending + approvedPending;

  return (
    <>
      <TopBar title="Earnings" subtitle="Track your campaign payouts and pending balances" />
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">

        {/* Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Received */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <CheckCircle2 className="w-32 h-32 text-emerald-600" />
            </div>
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-sm">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-500 text-sm uppercase tracking-wider">Received Earnings</h3>
                <p className="text-xs text-slate-400 font-medium">Successfully processed to your account</p>
              </div>
            </div>
            <p className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight relative z-10">
              ₹{totalReceived.toLocaleString()}
            </p>
          </div>

          {/* Pending */}
          <div className={`border rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden group ${
            totalPending > 0 ? "bg-amber-50 border-amber-200" : "bg-white border-slate-200"
          }`}>
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Clock className="w-32 h-32 text-amber-600" />
            </div>
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-sm ${
                totalPending > 0 ? "bg-amber-100 text-amber-600 border-amber-200" : "bg-amber-50 text-amber-600 border-amber-100"
              }`}>
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className={`font-bold text-sm uppercase tracking-wider ${totalPending > 0 ? "text-amber-700" : "text-slate-500"}`}>
                  Pending Earnings
                </h3>
                <p className={`text-xs font-medium ${totalPending > 0 ? "text-amber-600" : "text-slate-400"}`}>
                  {totalPending > 0
                    ? `${(approvedApps?.length ?? 0) + (paymentsData?.filter(p => p.payment_status === 'pending').length ?? 0)} payout(s) awaiting clearance`
                    : "Awaiting admin clearance"}
                </p>
              </div>
            </div>
            <div className="relative z-10">
              <p className={`text-4xl md:text-5xl font-extrabold tracking-tight ${totalPending > 0 ? "text-amber-800" : "text-slate-900"}`}>
                ₹{totalPending.toLocaleString()}
              </p>
              {(approvedApps?.length ?? 0) > 0 && (
                <div className="mt-4 flex items-center gap-2 text-xs font-bold text-amber-700 bg-amber-100 border border-amber-200 rounded-xl px-3 py-2 w-fit">
                  <Hourglass className="w-3.5 h-3.5" />
                  {approvedApps!.length} approved campaign{approvedApps!.length > 1 ? 's' : ''} — admin releasing payment soon
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Awaiting Payment strip — approved apps */}
        {(approvedApps?.length ?? 0) > 0 && (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-amber-100 flex items-center gap-3 bg-amber-100/60">
              <Hourglass className="w-4 h-4 text-amber-600" />
              <h3 className="font-bold text-amber-800 text-sm uppercase tracking-widest">Awaiting Payment</h3>
              <span className="ml-auto text-[10px] font-black text-amber-700 bg-amber-200 px-2.5 py-1 rounded-lg">
                {approvedApps!.length} campaign{approvedApps!.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="divide-y divide-amber-100">
              {approvedApps!.map((app: any) => {
                const campaign = Array.isArray(app.campaign) ? app.campaign[0] : app.campaign;
                const amt = campaign?.creator_budget ?? profile.price_per_reel ?? null;
                return (
                  <div key={app.id} className="px-6 py-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center border border-amber-200 shrink-0">
                      <Hourglass className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">{campaign?.title ?? "Campaign"}</p>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">{campaign?.brand_name ?? "Brand"}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-0.5">Expected Payout</p>
                      <p className="text-lg font-extrabold text-amber-800">
                        {amt ? `₹${Number(amt).toLocaleString()}` : "TBD"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Payment History */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-lg">
              <IndianRupee className="w-5 h-5 text-emerald-600" />
              Payment History
            </h3>
            <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">All Time</span>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[600px]">
              <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-100 bg-slate-50/40 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <div className="col-span-5">Campaign & Brand</div>
                <div className="col-span-3">Date</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2 text-right">Amount</div>
              </div>

              <div className="divide-y divide-slate-100">
                {(!paymentsData || paymentsData.length === 0) ? (
                  <div className="py-16 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                      <IndianRupee className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-base font-semibold text-slate-900">No payment records yet</p>
                    <p className="text-sm text-slate-500 mt-1">Complete campaigns to start seeing your payouts here.</p>
                  </div>
                ) : (
                  paymentsData.map((payment: any) => {
                    const campaignTitle = Array.isArray(payment.applications?.campaign) ? payment.applications.campaign[0]?.title : payment.applications?.campaign?.title;
                    const brandName = Array.isArray(payment.applications?.campaign) ? payment.applications.campaign[0]?.brand_name : payment.applications?.campaign?.brand_name;
                    const isPaid = payment.payment_status === 'paid';

                    return (
                      <div key={payment.id} className="px-6 py-5 hover:bg-slate-50/50 transition-colors grid grid-cols-12 gap-4 items-center group">
                        <div className="col-span-5 flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center border ${isPaid ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                            {isPaid ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate group-hover:text-blue-600 transition-colors">{campaignTitle || "Unknown Campaign"}</p>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">{brandName || "Brand"}</p>
                          </div>
                        </div>
                        <div className="col-span-3 text-sm text-slate-600 font-medium flex items-center">
                          {new Date(payment.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        <div className="col-span-2 flex items-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold ${isPaid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                            {isPaid ? "Received" : "Pending"}
                          </span>
                        </div>
                        <div className="col-span-2 flex justify-end items-center">
                          <span className={`text-lg font-extrabold ${isPaid ? 'text-slate-900' : 'text-slate-500'}`}>
                            ₹{Number(payment.amount).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
