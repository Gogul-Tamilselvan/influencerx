import { requireStaff } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { approveCreator, rejectCreator } from "@/app/actions";
import { TopBar } from "@/app/components";
import { Check, X, MapPin, ExternalLink, Users, Clock, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function StaffInfluencersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  const staff = await requireStaff();
  const supabase = await createAdminSupabase();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1"));
  const status = params.status ?? "pending";
  const perPage = 10;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const [
    { data: creators },
    { count: pendingCount },
    { count: approvedCount },
    { count: rejectedCount },
  ] = await Promise.all([
    supabase.from("users").select("*").eq("role", "creator").eq("status", status).eq("assigned_staff_id", staff.id).order("created_at", { ascending: true }).range(from, to),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "pending").eq("assigned_staff_id", staff.id),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "approved").eq("assigned_staff_id", staff.id),
    supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "creator").eq("status", "rejected").eq("assigned_staff_id", staff.id),
  ]);

  const tabs = [
    { key: "pending", label: "Pending KYC", count: pendingCount ?? 0, icon: Clock, color: "text-amber-600 bg-amber-50" },
    { key: "approved", label: "Approved", count: approvedCount ?? 0, icon: CheckCircle, color: "text-emerald-600 bg-emerald-50" },
    { key: "rejected", label: "Rejected", count: rejectedCount ?? 0, icon: XCircle, color: "text-red-500 bg-red-50" },
  ];

  return (
    <>
      <TopBar title="Influencers" subtitle="Verify KYC and manage influencer accounts" />
      <main className="p-6 md:p-8 space-y-6">

        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-4">
          {tabs.map((t) => (
            <div key={t.key} className="app-card flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${t.color}`}>
                <t.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{t.count}</p>
                <p className="text-sm text-gray-500">{t.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tab Filter */}
        <div className="flex gap-2 bg-white rounded-xl p-1.5 shadow-sm border border-gray-100 w-fit">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={`/staff/influencers?status=${t.key}`}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                status === t.key
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              {t.label}
              <span className={`ml-1.5 text-xs ${status === t.key ? "text-blue-200" : "text-gray-400"}`}>
                ({t.count})
              </span>
            </Link>
          ))}
        </div>

        {/* Influencer List */}
        <div className="app-card">
          <div className="flex items-center gap-3 mb-5">
            <Users className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900 capitalize">{status} Influencers</h2>
            <span className="ml-auto text-sm font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
              {creators?.length ?? 0}
            </span>
          </div>

          {creators?.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No {status} influencers.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {creators?.map((creator) => (
                <div key={creator.id} className="rounded-xl border border-gray-100 bg-gray-50/50 p-5 flex flex-col md:flex-row justify-between gap-4 hover:border-blue-100 hover:bg-blue-50/20 transition-all">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{creator.name}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">{creator.email} · {creator.phone}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="badge badge-active">{creator.followers_count?.toLocaleString()} followers</span>
                      <span className="badge badge-approved">{creator.niche}</span>
                      <span className="badge badge-completed">
                        <MapPin className="w-3 h-3 mr-1" />{creator.location}
                      </span>
                      {creator.price_per_reel && (
                        <span className="badge badge-paid">₹{Number(creator.price_per_reel).toLocaleString()}/reel</span>
                      )}
                    </div>
                    {creator.instagram_link && (
                      <Link href={creator.instagram_link} target="_blank" className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-pink-600 hover:text-pink-700">
                        <ExternalLink className="w-4 h-4" /> Instagram Profile
                      </Link>
                    )}
                    {creator.rejection_reason && (
                      <p className="mt-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                        Rejection reason: {creator.rejection_reason}
                      </p>
                    )}
                  </div>

                  {status === "pending" && (
                    <div className="flex flex-col gap-2 w-full md:w-[300px] shrink-0">
                      <form action={approveCreator}>
                        <input type="hidden" name="creator_id" value={creator.id} />
                        <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-white text-sm font-semibold hover:bg-emerald-600 transition-all">
                          <Check className="w-4 h-4" /> Approve
                        </button>
                      </form>
                      <form action={rejectCreator} className="flex gap-2">
                        <input type="hidden" name="creator_id" value={creator.id} />
                        <input name="reason" className="app-input !py-2 text-sm flex-1" placeholder="Reason (optional)" />
                        <button className="flex items-center justify-center rounded-xl bg-red-500 px-3 py-2.5 text-white hover:bg-red-600 transition-all shrink-0" title="Reject">
                          <X className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {(creators?.length ?? 0) === perPage && (
            <div className="flex justify-end mt-5 gap-2">
              {page > 1 && (
                <Link href={`/staff/influencers?status=${status}&page=${page - 1}`} className="app-button !bg-gray-100 !text-gray-700 hover:!bg-gray-200 text-sm">
                  ← Prev
                </Link>
              )}
              <Link href={`/staff/influencers?status=${status}&page=${page + 1}`} className="app-button text-sm">
                Next →
              </Link>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
