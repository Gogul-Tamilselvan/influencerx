import { requireAdmin } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { TopBar } from "@/app/components";
import { setCreatorNotice, removeCreatorNotice } from "@/app/actions";
import {
  Bell, Users, X, Send, Megaphone,
  CheckCircle2, AlertCircle, BellOff
} from "lucide-react";

export const revalidate = 30;

export default async function AdminNoticesPage() {
  await requireAdmin();
  const supabase = await createAdminSupabase();

  const { data: creators } = await supabase
    .from("users")
    .select("id, name, email, niche, status, notice, notice_title, profile_picture_url")
    .eq("role", "creator")
    .eq("status", "approved")
    .order("name", { ascending: true });

  const withNotice = (creators ?? []).filter((c: any) => c.notice);
  const withoutNotice = (creators ?? []).filter((c: any) => !c.notice);

  return (
    <>
      <TopBar title="Creator Notices" subtitle="Send instructions or messages to individual creators" />
      <main className="p-6 md:p-10 space-y-8 bg-[#f8fafc] min-h-screen">

        {/* Stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "Total Creators", value: (creators ?? []).length, icon: Users, tone: "bg-blue-50 text-blue-600 border-blue-100" },
            { label: "Active Notices", value: withNotice.length, icon: Bell, tone: withNotice.length > 0 ? "bg-amber-50 text-amber-600 border-amber-100" : "bg-slate-50 text-slate-400 border-slate-100" },
            { label: "No Notice", value: withoutNotice.length, icon: BellOff, tone: "bg-emerald-50 text-emerald-600 border-emerald-100" },
          ].map(card => (
            <div key={card.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <span className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${card.tone}`}>
                <card.icon className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{card.label}</p>
                <p className="text-2xl font-extrabold text-slate-900">{card.value}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Active Notices */}
        {withNotice.length > 0 && (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-amber-100 flex items-center gap-3 bg-amber-100/50">
              <Bell className="w-4 h-4 text-amber-600" />
              <h2 className="font-black text-amber-800 text-xs uppercase tracking-widest">Active Notices</h2>
              <span className="ml-auto text-[10px] font-black text-amber-700 bg-amber-200 px-2.5 py-1 rounded-lg">
                {withNotice.length} creator{withNotice.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="divide-y divide-amber-100">
              {withNotice.map((creator: any) => (
                <div key={creator.id} className="p-5 flex flex-col md:flex-row md:items-start gap-4">
                  <div className="flex items-center gap-3 md:w-56 shrink-0">
                    {creator.profile_picture_url ? (
                      <img src={creator.profile_picture_url} alt={creator.name} className="w-10 h-10 rounded-xl object-cover shrink-0 border border-amber-200" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-amber-200 text-amber-800 font-black flex items-center justify-center shrink-0 text-base">
                        {creator.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">{creator.name}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wide">{creator.niche}</p>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 bg-white rounded-xl border border-amber-200 p-4">
                    <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-1">{creator.notice_title}</p>
                    <p className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">{creator.notice}</p>
                  </div>

                  <form action={removeCreatorNotice} className="shrink-0">
                    <input type="hidden" name="creator_id" value={creator.id} />
                    <button
                      type="submit"
                      className="flex items-center gap-2 text-xs font-bold text-rose-600 bg-white border border-rose-200 px-4 py-2.5 rounded-xl hover:bg-rose-50 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Remove
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Send Notice to Creator */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/70">
            <Send className="w-4 h-4 text-blue-600" />
            <h2 className="font-bold text-slate-900 text-base">Send Notice to Creator</h2>
          </div>
          <div className="p-6">
            <form action={setCreatorNotice} className="space-y-5 max-w-2xl">
              {/* Creator select */}
              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-500" /> Select Creator
                </label>
                <select
                  name="creator_id"
                  required
                  className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                >
                  <option value="">— Choose a creator —</option>
                  {(creators ?? []).map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.niche}) {c.notice ? "⚠ has notice" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notice title */}
              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5 text-blue-500" /> Notice Title (optional)
                </label>
                <input
                  name="notice_title"
                  className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                  placeholder="e.g. Action Required, Campaign Update, Important Notice..."
                />
              </div>

              {/* Notice message */}
              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-blue-500" /> Message / Instructions
                </label>
                <textarea
                  name="notice"
                  required
                  rows={5}
                  className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors resize-none"
                  placeholder="Write the instructions or notice you want to show at the top of this creator's dashboard..."
                />
              </div>

              <div className="pt-1 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                >
                  <Send className="w-4 h-4" /> Send Notice
                </button>
                <p className="text-xs text-slate-400 font-medium">
                  This will appear immediately at the top of the creator's dashboard.
                </p>
              </div>
            </form>
          </div>
        </section>

        {/* All creators without notice */}
        {withoutNotice.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/70">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <h2 className="font-bold text-slate-900 text-base">Creators Without Active Notice</h2>
              <span className="ml-auto text-[10px] font-bold text-slate-400">{withoutNotice.length} creators</span>
            </div>
            <div className="divide-y divide-slate-100">
              {withoutNotice.map((creator: any) => (
                <div key={creator.id} className="px-5 py-4 flex items-center gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {creator.profile_picture_url ? (
                      <img src={creator.profile_picture_url} alt={creator.name} className="w-9 h-9 rounded-xl object-cover shrink-0 border border-slate-200" />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-500 font-bold flex items-center justify-center shrink-0 text-sm">
                        {creator.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 text-sm truncate">{creator.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wide">{creator.niche}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> No notice
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </>
  );
}
