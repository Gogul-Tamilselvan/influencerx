"use client";

import { useState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { createCampaign } from "@/app/actions";
import {
  Megaphone, ArrowRight, ArrowLeft, Rocket,
  Building2, FileText, IndianRupee, CalendarDays, ListChecks, Loader2
} from "lucide-react";

/** Tracks server-action submission state via useFormStatus */
function LaunchButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex-1 bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:active:scale-100"
    >
      {pending ? (
        <><Loader2 className="w-5 h-5 animate-spin" /> Launching...</>
      ) : (
        <><Rocket className="w-5 h-5" /> Launch Campaign</>
      )}
    </button>
  );
}

const STEPS = [
  { id: 1, label: "Campaign Info", icon: FileText },
  { id: 2, label: "Budget & Brief", icon: IndianRupee },
];

export default function NewCampaignForm() {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState({
    brand_name: "",
    title: "",
    deliverables: "",
    deadline: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [continuing, setContinuing] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  }

  function goNext(e: React.FormEvent) {
    e.preventDefault();
    if (!values.brand_name || !values.title || !values.deliverables || !values.deadline) {
      setError("Please fill in all fields before continuing.");
      return;
    }
    setError(null);
    setContinuing(true);
    // brief tick so the spinner is visible before re-render
    setTimeout(() => {
      setStep(2);
      setContinuing(false);
    }, 300);
  }

  return (
    <div className="space-y-8">
      {/* Step Indicator */}
      <div className="flex items-center gap-0">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1 last:flex-none">
            <button
              type="button"
              onClick={() => { if (s.id < step) setStep(s.id); }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl font-bold text-sm transition-all ${
                step === s.id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                  : step > s.id
                  ? "bg-emerald-50 text-emerald-700 cursor-pointer hover:bg-emerald-100"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
            >
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                step === s.id ? "bg-white/20" : step > s.id ? "bg-emerald-200 text-emerald-700" : "bg-slate-200 text-slate-400"
              }`}>
                {step > s.id ? "✓" : s.id}
              </span>
              {s.label}
            </button>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 rounded-full transition-colors ${step > s.id ? "bg-emerald-200" : "bg-slate-100"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1 — Campaign Info */}
      {step === 1 && (
        <form onSubmit={goNext} className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-500" /> Brand Name
              </label>
              <input
                name="brand_name"
                value={values.brand_name}
                onChange={handleChange}
                className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                placeholder="e.g. Nike"
                required
              />
            </div>
            <div>
              <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <Megaphone className="w-3.5 h-3.5 text-blue-500" /> Campaign Title
              </label>
              <input
                name="title"
                value={values.title}
                onChange={handleChange}
                className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                placeholder="Summer Drop"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-500" /> Deliverables
            </label>
            <textarea
              name="deliverables"
              value={values.deliverables}
              onChange={handleChange}
              className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors min-h-[130px] resize-none"
              placeholder="What exactly does the creator need to post? e.g. 1 Instagram Reel + 2 Story mentions"
              required
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-blue-500" /> Application Deadline
            </label>
            <input
              name="deadline"
              type="date"
              value={values.deadline}
              onChange={handleChange}
              className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors"
              required
            />
          </div>

          {error && (
            <p className="text-sm font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-4 py-3">
              {error}
            </p>
          )}

          <div className="pt-2 border-t border-slate-100">
            <button
              type="submit"
              disabled={continuing}
              className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {continuing ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Loading...</>
              ) : (
                <>Continue to Pricing <ArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Step 2 — Budget & Brief */}
      {step === 2 && (
        <form ref={formRef} action={createCampaign} className="space-y-6 animate-fade-in">
          {/* Hidden fields from step 1 */}
          <input type="hidden" name="brand_name" value={values.brand_name} />
          <input type="hidden" name="title" value={values.title} />
          <input type="hidden" name="deliverables" value={values.deliverables} />
          <input type="hidden" name="deadline" value={values.deadline} />

          {/* Pricing block */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-6 space-y-5">
            <p className="text-xs font-black text-blue-700 uppercase tracking-widest flex items-center gap-2">
              💰 Pricing (Admin Only — Creators cannot see these)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-1 block">
                  Brand Budget (₹)
                </label>
                <p className="text-[11px] text-slate-500 mb-2">Total amount charged to the brand</p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    name="budget"
                    type="number"
                    className="app-input w-full bg-white border-slate-200 !pl-8"
                    placeholder="50000"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-1 block">
                  Creator Payout (₹)
                </label>
                <p className="text-[11px] text-slate-500 mb-2">Amount you pay out to creators</p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    name="creator_budget"
                    type="number"
                    className="app-input w-full bg-white border-slate-200 !pl-8"
                    placeholder="35000"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Requirements */}
          <div>
            <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <ListChecks className="w-3.5 h-3.5 text-blue-500" /> Creator Requirements
            </label>
            <textarea
              name="requirements"
              className="app-input w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors min-h-[130px] resize-none"
              placeholder="Minimum follower count, target niche, engagement rate expectations, etc."
              required
            />
          </div>

          {/* Summary strip */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap gap-4 text-xs font-bold text-slate-600">
            <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-slate-400" /> {values.brand_name}</span>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1.5"><Megaphone className="w-3.5 h-3.5 text-slate-400" /> {values.title}</span>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5 text-slate-400" /> {new Date(values.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
          </div>

          <div className="pt-2 border-t border-slate-100 flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-2 px-6 py-4 rounded-2xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <LaunchButton />
          </div>
        </form>
      )}
    </div>
  );
}
