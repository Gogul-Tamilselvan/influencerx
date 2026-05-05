import { requireAdmin } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { approveCreator, rejectCreator } from "@/app/actions";
import { TopBar } from "@/app/components";
import { Users, Clock, CheckCircle, XCircle, TrendingUp, MapPin, Search, Eye } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminCreatorsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1"));
  const currentStatus = params.status ?? "pending";
  const perPage = 10;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const [{ data: creators }, { count: pendingCount }, { count: approvedCount }, { count: rejectedCount }] =
    await Promise.all([
      supabase.from("users")
        .select("*")
        .eq("role", "creator")
        .eq("status", currentStatus)
        .order("created_at", { ascending: false })
        .range(from, to),
      supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "pending"),
      supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "approved"),
      supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "rejected"),
    ]);

  const totalCount = currentStatus === "pending" ? pendingCount : currentStatus === "approved" ? approvedCount : rejectedCount;
  const totalCreators = (pendingCount ?? 0) + (approvedCount ?? 0) + (rejectedCount ?? 0);

  return (
    <>
      <TopBar title="Creator Management" subtitle="Verification queue and talent approval center" />
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 md:p-7 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">Creator Review Center</h2>
              <p className="text-slate-500 mt-1">Track onboarding status, verify profiles quickly, and maintain a clean creator base.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Pending", value: pendingCount ?? 0, icon: Clock, tone: "text-amber-700 bg-amber-50 border-amber-200" },
                { label: "Approved", value: approvedCount ?? 0, icon: CheckCircle, tone: "text-emerald-700 bg-emerald-50 border-emerald-200" },
                { label: "Rejected", value: rejectedCount ?? 0, icon: XCircle, tone: "text-rose-700 bg-rose-50 border-rose-200" },
                { label: "Total", value: totalCreators, icon: Users, tone: "text-violet-700 bg-violet-50 border-violet-200" },
              ].map((item) => (
                <div key={item.label} className={`rounded-xl border px-4 py-3 ${item.tone}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] uppercase tracking-wider font-semibold">{item.label}</p>
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <p className="mt-1 text-2xl font-extrabold">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl w-full md:w-auto">
            {[
              { id: "pending", label: "Pending Review", count: pendingCount },
              { id: "approved", label: "Approved", count: approvedCount },
              { id: "rejected", label: "Rejected", count: rejectedCount },
            ].map((tab) => (
              <Link
                key={tab.id}
                href={`/admin/creators?status=${tab.id}`}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  currentStatus === tab.id
                    ? "bg-white text-blue-600 shadow-sm border border-slate-200"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  currentStatus === tab.id ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-600"
                }`}>
                  {tab.count ?? 0}
                </span>
              </Link>
            ))}
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              placeholder="Search creators (UI placeholder)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:ring-2 focus:ring-blue-600/20 focus:border-blue-400 outline-none transition-all font-medium"
            />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4">
          {creators?.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-20 text-center shadow-sm">
              <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Users className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">No creators found</h3>
              <p className="text-slate-500 max-w-sm mx-auto">There are no creators with status "{currentStatus}" at the moment.</p>
            </div>
          ) : (
            creators?.map((creator) => (
              <article key={creator.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-blue-200 hover:shadow-sm transition-all group">
                <div className="p-6 grid grid-cols-1 xl:grid-cols-[1.2fr_1fr_auto] gap-5 items-center">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-black text-xl shadow-md shrink-0">
                      {creator.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-extrabold text-slate-900 truncate">{creator.name}</h3>
                      <p className="text-xs font-bold text-blue-600 mt-1 uppercase tracking-wider">{creator.niche}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                          {Number(creator.followers_count).toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
                          <MapPin className="w-3.5 h-3.5" />
                          {creator.location || "Unknown"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Status</p>
                      <p className="text-sm font-bold text-slate-800 capitalize">{creator.status}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Phone</p>
                      <p className="text-sm font-bold text-slate-800 truncate">{creator.phone || "N/A"}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 xl:justify-end">
                    <Link href={`/admin/creators/${creator.id}`} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black transition-all">
                      <Eye className="w-4 h-4" /> Preview
                    </Link>
                    {currentStatus === "pending" && (
                      <div className="flex gap-2">
                        <form action={approveCreator}>
                          <input type="hidden" name="creator_id" value={creator.id} />
                          <button className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all border border-emerald-100">
                            <CheckCircle className="w-5 h-5" />
                          </button>
                        </form>
                        <form action={rejectCreator}>
                          <input type="hidden" name="creator_id" value={creator.id} />
                          <button className="flex items-center justify-center w-10 h-10 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-all border border-red-100">
                            <XCircle className="w-5 h-5" />
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {(totalCount ?? 0) > perPage && (
          <div className="flex items-center justify-center gap-2 pt-6">
            {Array.from({ length: Math.ceil((totalCount ?? 0) / perPage) }).map((_, i) => (
              <Link
                key={i}
                href={`/admin/creators?status=${currentStatus}&page=${i + 1}`}
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all ${
                  page === i + 1
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                    : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-200"
                }`}
              >
                {i + 1}
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
