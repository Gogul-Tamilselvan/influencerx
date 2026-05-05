"use client";

import Link from "next/link";
import { signUpCreator } from "@/app/actions";
import { Zap, ArrowRight, User, Mail, Phone, Link2, Users, MapPin, Lock, Hash, ArrowLeft } from "lucide-react";
import { useState, useRef } from "react";

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const formRef = useRef<HTMLFormElement>(null);

  const handleNextStep = () => {
    // Validate Step 1 fields before proceeding
    const form = formRef.current;
    if (!form) return;

    // Check validity of Step 1 inputs
    const inputs = form.querySelectorAll(".step-1-input");
    let allValid = true;
    inputs.forEach((input) => {
      if (!(input as HTMLInputElement).checkValidity()) {
        (input as HTMLInputElement).reportValidity();
        allValid = false;
      }
    });

    if (allValid) setStep(2);
  };

  return (
    <main className="min-h-screen flex items-center justify-center py-12 px-6 bg-slate-50 selection:bg-blue-100 selection:text-blue-900 relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="w-[800px] h-[800px] bg-blue-100/50 rounded-full blur-[100px] -top-40 -right-40 absolute" />
      </div>

      <div className="w-full max-w-xl relative z-10">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <span className="font-extrabold text-slate-900 text-2xl tracking-tight">InfluenceX</span>
        </div>

        <div className="bg-white rounded-3xl p-8 md:p-10 shadow-xl shadow-slate-200/50 border border-slate-100 transition-all">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Apply as a Creator</h1>
            <p className="text-sm text-slate-500">
              {step === 1 ? "Step 1: Your Login Details" : "Step 2: Your Creator Profile"}
            </p>
          </div>

          <form ref={formRef} action={signUpCreator} className="space-y-5">
            
            {/* STEP 1: Personal Details */}
            <div className={step === 1 ? "space-y-5 block" : "hidden"}>
              <Field label="Full Name" icon={<User className="w-4 h-4" />}>
                <input name="name" placeholder="Priya Sharma" required className="app-input !pl-10 step-1-input" />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Email" icon={<Mail className="w-4 h-4" />}>
                  <input name="email" type="email" placeholder="you@example.com" required className="app-input !pl-10 step-1-input" />
                </Field>
                <Field label="Phone" icon={<Phone className="w-4 h-4" />}>
                  <input name="phone" placeholder="+91 98765 43210" required className="app-input !pl-10 step-1-input" />
                </Field>
              </div>

              <Field label="Password" icon={<Lock className="w-4 h-4" />}>
                <input name="password" type="password" placeholder="Create a strong password" required className="app-input !pl-10 step-1-input" />
              </Field>

              <button type="button" onClick={handleNextStep} className="app-button w-full py-3.5 text-sm mt-4">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* STEP 2: Creator Details */}
            <div className={step === 2 ? "space-y-5 block" : "hidden"}>
              <Field label="Instagram URL" icon={<Link2 className="w-4 h-4" />}>
                <input name="instagram_link" placeholder="https://instagram.com/yourhandle" required className="app-input !pl-10" />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Followers Count" icon={<Users className="w-4 h-4" />}>
                  <input name="followers_count" type="number" placeholder="12500" required className="app-input !pl-10" />
                </Field>
                <Field label="Niche" icon={<Hash className="w-4 h-4" />}>
                  <input name="niche" placeholder="Fashion, Tech..." required className="app-input !pl-10" />
                </Field>
              </div>

              <Field label="City / Location" icon={<MapPin className="w-4 h-4" />}>
                <input name="location" placeholder="Mumbai, India" required className="app-input !pl-10" />
              </Field>

              <div className="flex gap-3 mt-4 pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary py-3.5 px-6">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button type="submit" className="app-button flex-1 py-3.5 text-sm">
                  Submit Application <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </form>

          <p className="mt-8 text-center text-sm font-medium text-slate-500">
            Already registered?{" "}
            <Link href="/login" className="font-bold text-blue-600 hover:text-blue-700 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">{label}</label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>
        {children}
      </div>
    </div>
  );
}
