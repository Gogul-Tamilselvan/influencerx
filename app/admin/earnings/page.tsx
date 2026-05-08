import { requireAdmin } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { TopBar } from "@/app/components";
import {
  IndianRupee, TrendingUp, Wallet, Briefcase,
  CheckCircle2, Clock, ArrowRight, BarChart3,
  BadgeIndianRupee, ChevronRight, AlertCircle
} from "lucide-react";
import Link from "next/link";

export const revalidate = 60;

export default async function AdminEarningsPage() {
  await requireAdmin();
  const supabase = await createAdminSupabase();

  // All campaigns with budget data
  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("id, title, brand_name, budget, creator_budget, status, created_at")
    .order("created_at", { ascending: false });

  // All payments with application → campaign + creator info
  const { data: payments } = await supabase
    .from("payments")
    .select(`
      id, amount, payment_status, created_at, transaction_reference,
      applications!inner(
        id, status,
        campaign:campaigns(id, title, brand_name, budget, creator_budget),
        creator:users!applications_creator_id_fkey(name, price_per_reel)
      )
    `)
    .order("created_at", { ascending: false });

  // Applications awaiting payment (approved, no payment released yet)
  const { data: pendingApps } = await supabase
    .from("applications")
    .select(`
      id, status, updated_at,
      campaign:campaigns(id, title, brand_name, budget, creator_budget),
      creator:users!applications_creator_id_fkey(name, price_per_reel)
    `)
    .eq("status", "approved")
    .order("updated_at", { ascending: false });

  // ── Aggregates ──────────────────────────────────────────────────────────────
  const totalBrandRevenue = (campaigns ?? []).reduce((s, c) => s + Number(c.budget || 0), 0);
  const totalBudgeted = (campaigns ?? []).reduce((s, c) => s + Number(c.creator_budget || 0), 0);
  const paidPayments = (payments ?? []).filter((p: any) => p.payment_status === "paid");
  const totalPaidOut = paidPayments.reduce((s: number, p: any) => s + Number(p.amount || 0), 0);
  const totalProfit = totalBrandRevenue - totalPaidOut;

  const pendingDueAmount = (pendingApps ?? []).reduce((s: number, app: any) => {
    const campaign = Array.isArray(app.campaign) ? app.campaign[0] : app.campaign;
    const creator = Array.isArray(app.creator) ? app.creator[0] : app.creator;
    return s + Number(campaign?.creator_budget ?? creator?.price_per_reel ?? 0);
  }, 0);

  // ── Per-campaign aggregation ─────────────────────────────────────────────────
  type CampaignRow = {
    id: string; title: string; brand_name: string;
    budget: number; creator_budget: number | null; status: string; created_at: string;
    paid: number; pending: number; budgeted: number;
    profit: number; paymentCount: number;
  };

  const campaignMap: Record<string, CampaignRow> = {};
  for (const c of campaigns ?? []) {
    campaignMap[c.id] = {
      id: c.id, title: c.title, brand_name: c.brand_name,
      budget: Number(c.budget || 0),
      creator_budget: c.creator_budget !== null ? Number(c.creator_budget) : null,
      status: c.status, created_at: c.created_at,
      paid: 0, pending: 0, budgeted: Number(c.creator_budget || 0),
      profit: 0, paymentCount: 0,
    };
  }

  for (const p of payments ?? []) {
    const app = p.applications as any;
    const campaign = Array.isArray(app?.campaign) ? app.campaign[0] : app?.campaign;
    if (!campaign?.id || !campaignMap[campaign.id]) continue;
    const row = campaignMap[campaign.id];
    if ((p as any).payment_status === "paid") {
      row.paid += Number((p as any).amount || 0);
    } else {
      row.pending += Number((p as any).amount || 0);
    }
    row.paymentCount++;
  }

  for (const app of pendingApps ?? []) {
    const campaign = Array.isArray((app as any).campaign) ? (app as any).campaign[0] : (app as any).campaign;
    const creator = Array.isArray((app as any).creator) ? (app as any).creator[0] : (app as any).creator;
    if (!campaign?.id || !campaignMap[campaign.id]) continue;
    const amt = Number(campaign?.creator_budget ?? creator?.price_per_reel ?? 0);
    campaignMap[campaign.id].pending += amt;
  }

  for (const row of Object.values(campaignMap)) {
    row.profit = row.budget - row.paid;
  }

  const campaignRows = Object.values(campaignMap).sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <>
      <TopBar title="Financial Overview" subtitle="Campaign earnings, creator payouts and platform profit" />
      <main className="p-6 md:p-10 space-y-8 bg-[#f8fafc] min-h-screen">

        {/* ── Top KPI Row ─────────────────────────────────────────────────────── */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Brand Revenue", value: `₹${totalBrandRevenue.toLocaleString()}`,
              sub: `${campaigns?.length ?? 0} campaigns`, icon: Briefcase,
              tone: "bg-indigo-50 text-indigo-600 border-indigo-100",
            },
            {
              label: "Creator Payouts", value: `₹${totalPaidOut.toLocaleString()}`,
              sub: `${paidPayments.length} payments released`, icon: IndianRupee,
              tone: "bg-amber-50 text-amber-600 border-amber-100",
            },
            {
              label: "Pending Payouts", value: `₹${pendingDueAmount.toLocaleString()}`,
              sub: `${pendingApps?.length ?? 0} awaiting payment`, icon: Clock,
              tone: (pendingApps?.length ?? 0) > 0 ? "bg-rose-50 text-rose-600 border-rose-100" : "bg-slate-50 text-slate-400 border-slate-100",
            },
            {
              label: "Platform Profit", value: `₹${totalProfit.toLocaleString()}`,
              sub: "Revenue − actual payouts", icon: TrendingUp,
              tone: "bg-emerald-50 text-emerald-600 border-emerald-100",
            },
          ].map(card => (
            <div key={card.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{card.label}</p>
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center border ${card.tone}`}>
                  <card.icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">{card.value}</p>
              <p className="text-[10px] font-semibold text-slate-400 mt-1">{card.sub}</p>
            </div>
          ))}
        </section>

        {/* ── Pending Payouts Alert ─────────────────────────────────────────── */}
        {(pendingApps?.length ?? 0) > 0 && (
          <section className="bg-rose-50 border border-rose-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-rose-100 flex items-center gap-3 bg-rose-100/60">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <h3 className="font-black text-rose-800 text-xs uppercase tracking-widest">Payouts Awaiting Release</h3>
              <span className="ml-auto text-[10px] font-black text-rose-700 bg-rose-200 px-2.5 py-1 rounded-lg">
                {pendingApps!.length} creator{pendingApps!.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="divide-y divide-rose-100">
              {pendingApps!.map((app: any) => {
                const campaign = Array.isArray(app.campaign) ? app.campaign[0] : app.campaign;
                const creator = Array.isArray(app.creator) ? app.creator[0] : app.creator;
                const amt = campaign?.creator_budget ?? creator?.price_per_reel ?? null;
                return (
                  <div key={app.id} className="px-6 py-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 text-sm">{creator?.name ?? "Creator"}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{campaign?.title ?? "—"} · {campaign?.brand_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-extrabold text-rose-700">{amt ? `₹${Number(amt).toLocaleString()}` : "TBD"}</p>
                      <p className="text-[10px] text-rose-500 font-semibold">due</p>
                    </div>
                    <Link
                      href={`/admin/campaigns/${campaign?.id}`}
                      className="shrink-0 flex items-center gap-1 text-xs font-bold bg-rose-600 text-white px-3 py-2 rounded-xl hover:bg-rose-700 transition-colors"
                    >
                      Pay <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Per-Campaign Table ───────────────────────────────────────────────── */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/70">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-base">Campaign Financial Breakdown</h3>
            <span className="ml-auto text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
              {campaignRows.length} campaigns
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[780px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/40">
                  <th className="text-left px-6 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Campaign</th>
                  <th className="text-right px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Brand Budget</th>
                  <th className="text-right px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Budgeted Payout</th>
                  <th className="text-right px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Paid Out</th>
                  <th className="text-right px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending Due</th>
                  <th className="text-right px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Profit</th>
                  <th className="px-4 py-3.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaignRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-sm text-slate-400 font-medium">No campaigns found.</td>
                  </tr>
                ) : campaignRows.map(row => {
                  const pendingBalance = (row.creator_budget ?? 0) - row.paid;
                  const hasUnpaid = row.pending > 0;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${row.status === 'open' ? 'bg-indigo-400 animate-pulse' : 'bg-slate-300'}`} />
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{row.title}</p>
                            <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide mt-0.5">{row.brand_name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="font-bold text-slate-700">₹{row.budget.toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="font-semibold text-slate-500">
                          {row.budgeted > 0 ? `₹${row.budgeted.toLocaleString()}` : <span className="text-slate-300">—</span>}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        {row.paid > 0 ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg text-xs">
                            <CheckCircle2 className="w-3 h-3" /> ₹{row.paid.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-slate-300 font-semibold text-xs">₹0</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right">
                        {hasUnpaid ? (
                          <span className="inline-flex items-center gap-1 font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-lg text-xs">
                            <Clock className="w-3 h-3" /> ₹{row.pending.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-slate-300 font-semibold text-xs">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className={`font-extrabold ${row.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          ₹{row.profit.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          href={`/admin/campaigns/${row.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 px-2.5 py-1.5 rounded-lg transition-all"
                        >
                          View <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Totals row */}
              {campaignRows.length > 0 && (
                <tfoot>
                  <tr className="bg-slate-50 border-t-2 border-slate-200">
                    <td className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Totals</td>
                    <td className="px-4 py-4 text-right font-extrabold text-slate-900">₹{totalBrandRevenue.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right font-extrabold text-slate-600">₹{totalBudgeted.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right font-extrabold text-emerald-700">₹{totalPaidOut.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right font-extrabold text-rose-600">
                      {pendingDueAmount > 0 ? `₹${pendingDueAmount.toLocaleString()}` : "—"}
                    </td>
                    <td className="px-4 py-4 text-right font-extrabold text-emerald-600">₹{totalProfit.toLocaleString()}</td>
                    <td />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>

        {/* ── Payment History ──────────────────────────────────────────────────── */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/70">
            <BadgeIndianRupee className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-base">Payment History</h3>
            <span className="ml-auto text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
              {payments?.length ?? 0} records
            </span>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/40">
                  <th className="text-left px-6 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Creator</th>
                  <th className="text-left px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Campaign</th>
                  <th className="text-left px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Reference</th>
                  <th className="text-left px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                  <th className="text-center px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="text-right px-6 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(!payments || payments.length === 0) ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-sm text-slate-400 font-medium">No payments recorded yet.</td>
                  </tr>
                ) : payments.map((p: any) => {
                  const app = p.applications;
                  const campaign = Array.isArray(app?.campaign) ? app.campaign[0] : app?.campaign;
                  const creator = Array.isArray(app?.creator) ? app.creator[0] : app?.creator;
                  const isPaid = p.payment_status === "paid";
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900">{creator?.name ?? "—"}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-700 truncate max-w-[180px]">{campaign?.title ?? "—"}</p>
                        <p className="text-[11px] text-slate-400 uppercase font-medium tracking-wide">{campaign?.brand_name}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-mono text-xs text-slate-500 bg-slate-50 border border-slate-200 px-2 py-1 rounded-md">
                          {p.transaction_reference ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-600 font-medium text-xs">
                        {new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                          isPaid ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}>
                          {isPaid ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {isPaid ? "Paid" : "Pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`text-base font-extrabold ${isPaid ? "text-slate-900" : "text-slate-400"}`}>
                          ₹{Number(p.amount).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </>
  );
}
