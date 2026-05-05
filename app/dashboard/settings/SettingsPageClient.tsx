"use client";

import { useState } from "react";
import { TopBar } from "@/app/components";
import { updateCreatorSettings } from "@/app/actions";
import { CheckCircle2, AlertCircle, CircleDollarSign, Landmark, UserRound, Camera, Phone, ShieldCheck, Wallet } from "lucide-react";
import { useFormStatus } from "react-dom";

function SubmitButton({ children, pendingText }: { children: React.ReactNode, pendingText: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="app-button inline-flex items-center justify-center gap-2">
      {pending ? pendingText : children}
    </button>
  );
}

export default function SettingsPage({
  profile,
}: {
  profile: any;
}) {
  const [error, setError] = useState<string | null>(null);

  async function handleSaveSettings(formData: FormData) {
    setError(null);
    try {
      await updateCreatorSettings(formData);
    } catch (err: any) {
      setError(err?.message ?? "Failed to update creator settings.");
    }
  }

  return (
    <>
      <TopBar title="Settings" subtitle="Manage your public profile and payout preferences" />
      <main className="p-6 md:p-10 bg-[#f8fafc] min-h-screen">
        <div className="max-w-6xl mx-auto space-y-6">
          <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-7 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Creator Settings</h2>
                <p className="text-slate-500 mt-1">Keep your profile and payment information updated for faster campaign matching and payouts.</p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Phone Status</p>
                  <p className={`mt-1 text-sm font-bold ${profile.phone_verified ? "text-emerald-600" : "text-amber-600"}`}>
                    {profile.phone_verified ? "Verified" : "Pending"}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Payout Setup</p>
                  <p className={`mt-1 text-sm font-bold ${profile.upi_link || profile.bank_account_number ? "text-blue-600" : "text-slate-600"}`}>
                    {profile.upi_link || profile.bank_account_number ? "Configured" : "Not Added"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm font-medium flex items-start gap-3 border border-red-100">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form action={handleSaveSettings} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-8 space-y-6">
              <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/60 flex items-center gap-3">
                  <UserRound className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900 text-lg">Creator Profile</h3>
                </div>
                <div className="p-6 grid md:grid-cols-2 gap-4">
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Full Name</span>
                    <input name="name" defaultValue={profile.name ?? ""} className="app-input" required />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Instagram Link</span>
                    <input name="instagram_link" defaultValue={profile.instagram_link ?? ""} className="app-input" required />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Followers Count</span>
                    <input name="followers_count" type="number" min="0" defaultValue={profile.followers_count ?? 0} className="app-input" required />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Niche</span>
                    <input name="niche" defaultValue={profile.niche ?? ""} className="app-input" required />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Location</span>
                    <input name="location" defaultValue={profile.location ?? ""} className="app-input" required />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Rate Per Reel (INR)</span>
                    <input name="price_per_reel" type="number" min="0" defaultValue={profile.price_per_reel ?? ""} className="app-input" placeholder="5000" />
                  </label>
                </div>
              </section>

              <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/60 flex items-center gap-3">
                  <CircleDollarSign className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-slate-900 text-lg">Payout Details</h3>
                </div>
                <div className="p-6 grid md:grid-cols-2 gap-4">
                  <label className="space-y-1.5 md:col-span-2">
                    <span className="text-sm font-semibold text-slate-700">UPI Link / UPI ID</span>
                    <input name="upi_link" defaultValue={profile.upi_link ?? ""} className="app-input" placeholder="yourname@okbank" />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Account Holder Name</span>
                    <input name="bank_account_name" defaultValue={profile.bank_account_name ?? ""} className="app-input" />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Bank Name</span>
                    <input name="bank_name" defaultValue={profile.bank_name ?? ""} className="app-input" />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">Account Number</span>
                    <input name="bank_account_number" defaultValue={profile.bank_account_number ?? ""} className="app-input" />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-sm font-semibold text-slate-700">IFSC Code</span>
                    <input name="bank_ifsc_code" defaultValue={profile.bank_ifsc_code ?? ""} className="app-input uppercase" />
                  </label>
                </div>
              </section>
            </div>

            <div className="xl:col-span-4 space-y-6 xl:sticky xl:top-6">
              <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-slate-900 text-base">Verification</h3>
                  </div>
                  {profile.phone_verified ? (
                    <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1 rounded-lg text-[11px] font-bold">
                      Pending
                    </span>
                  )}
                </div>
                <div className="p-6 space-y-3 text-sm">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-slate-500 mb-1 inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      Registered Phone
                    </p>
                    <p className="font-semibold text-slate-900">{profile.phone || "Not available"}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-slate-500 mb-1 inline-flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-pink-500" />
                      Social Handle
                    </p>
                    <p className="font-semibold text-slate-900 break-all">{profile.instagram_link || "Not available"}</p>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/60 flex items-center gap-3">
                  <Wallet className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-slate-900 text-base">Save Changes</h3>
                </div>
                <div className="p-6">
                  <p className="text-sm text-slate-500 mb-4">Updating settings helps brands discover the right creators and ensures payout details are ready.</p>
                  <SubmitButton pendingText="Saving settings...">
                    <Landmark className="w-4 h-4" />
                    Save Settings
                  </SubmitButton>
                </div>
              </section>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
