"use client";

import Link from "next/link";
import { Zap, ArrowRight, TrendingUp, ShieldCheck, Star, Users, CheckCircle, Sparkles, Link2, Plus, Minus } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen bg-white text-slate-900 flex flex-col overflow-hidden relative selection:bg-blue-100 selection:text-blue-900">
      
      {/* Massive soft radial blur in the background (similar to the reference image) */}
      <div className="pointer-events-none absolute inset-0 flex justify-center overflow-hidden z-0">
        <div className="w-[1200px] h-[800px] bg-blue-100/50 rounded-full blur-[120px] -top-40 absolute" />
        <div className="w-[800px] h-[600px] bg-indigo-50/40 rounded-full blur-[100px] top-20 absolute" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <span className="font-bold text-slate-900 text-xl tracking-tight">InfluenceX</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 font-medium text-sm text-slate-600">
          <Link href="#" className="hover:text-slate-900 transition-colors">Home</Link>
          <Link href="#" className="hover:text-slate-900 transition-colors">About</Link>
          <Link href="#" className="hover:text-slate-900 transition-colors">Features</Link>
          <Link href="#" className="hover:text-slate-900 transition-colors">Brands</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login" className="app-button px-6 py-2 text-sm">
            Login
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 pt-20 pb-16">
        <div className="animate-fade-up">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold leading-[1.1] tracking-tight mb-6 max-w-4xl text-slate-900">
            The Future of Influencer<br />Marketing is Here
          </h1>
        </div>
        <div className="animate-fade-up" style={{ animationDelay: "100ms" }}>
          <p className="text-lg text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Immediately reduce administrative workload, boost brand satisfaction, and enhance campaign coordination with our intuitive, all-in-one platform.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: "200ms" }}>
          <Link href="/signup" className="app-button text-sm px-8 py-3.5 text-base shadow-blue-500/20">
            Join as Creator
          </Link>
          <Link href="/login" className="btn-secondary text-sm px-8 py-3.5 text-base">
            Login
          </Link>
        </div>

        {/* Dashboard Mockup (Glass pane) */}
        <div className="mt-20 w-full max-w-5xl animate-fade-up relative z-20" style={{ animationDelay: "300ms" }}>
          <div className="glass-panel rounded-3xl p-4 md:p-6 shadow-2xl shadow-blue-900/5 mx-auto bg-white/60">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[400px]">
              {/* Fake Dashboard Header */}
              <div className="h-14 border-b border-slate-100 flex items-center justify-between px-6 bg-slate-50/50">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-slate-200"/><div className="w-3 h-3 rounded-full bg-slate-200"/><div className="w-3 h-3 rounded-full bg-slate-200"/></div>
                <div className="w-48 h-8 bg-white border border-slate-200 rounded-full shadow-sm flex items-center px-3"><div className="w-3 h-3 border-2 border-slate-300 rounded-full" /></div>
                <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">IS</div><span className="text-xs font-semibold text-slate-600 hidden sm:block">Isha Sharma</span></div>
              </div>
              {/* Fake Dashboard Body */}
              <div className="flex-1 p-6 flex gap-6 bg-[#fafbfc]">
                <div className="w-48 hidden md:flex flex-col gap-2">
                  <div className="h-8 bg-blue-50 rounded-lg w-full" />
                  <div className="h-8 bg-transparent rounded-lg w-full" />
                  <div className="h-8 bg-transparent rounded-lg w-full" />
                </div>
                <div className="flex-1 flex flex-col gap-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="h-24 bg-white border border-slate-100 shadow-sm rounded-xl p-4 flex flex-col justify-between"><div className="w-8 h-8 bg-blue-50 rounded-lg"/><div className="h-6 w-16 bg-slate-100 rounded"/></div>
                    <div className="h-24 bg-white border border-slate-100 shadow-sm rounded-xl p-4 flex flex-col justify-between"><div className="w-8 h-8 bg-emerald-50 rounded-lg"/><div className="h-6 w-16 bg-slate-100 rounded"/></div>
                    <div className="h-24 bg-white border border-slate-100 shadow-sm rounded-xl p-4 flex flex-col justify-between"><div className="w-8 h-8 bg-amber-50 rounded-lg"/><div className="h-6 w-16 bg-slate-100 rounded"/></div>
                  </div>
                  <div className="flex-1 bg-white border border-slate-100 shadow-sm rounded-xl" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Brand Logos */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-x-12 gap-y-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500 animate-fade-up" style={{ animationDelay: "400ms" }}>
          <div className="flex items-center gap-2 text-xl font-bold text-slate-800"><Zap className="w-6 h-6 text-blue-600" /> Boltshift</div>
          <div className="flex items-center gap-2 text-xl font-bold text-slate-800"><div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500"/> FocalPoint</div>
          <div className="flex items-center gap-2 text-xl font-bold text-slate-800"><div className="w-6 h-6 bg-blue-500 rounded-sm" /> Hourglass</div>
          <div className="flex items-center gap-2 text-xl font-bold text-slate-800"><div className="w-6 h-6 rounded-full border-4 border-emerald-500" /> Galileo</div>
        </div>
      </section>

      {/* Problems Section */}
      <section className="relative z-10 py-24 px-6 bg-slate-50/50 mt-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="badge-outline mb-4">Problems</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">The Hidden Drain on Marketing Teams</h2>
            <p className="text-base text-slate-500 max-w-2xl mx-auto">
              Marketing should be focused on the campaign, but outdated systems turn coordination into a massive administrative burden.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center mb-6 text-red-500">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Lack of Insight</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Disconnected data and siloed systems prevent you from seeing where the workflow breaks down, stifling operational growth.</p>
            </div>
            
            <div className="bg-blue-600 p-8 rounded-3xl border border-blue-500 shadow-lg shadow-blue-500/20 text-white transform md:-translate-y-4">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-6 text-white">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">Creator Friction</h3>
              <p className="text-blue-100 text-sm leading-relaxed">Inconsistent communication, delayed responses, and missed deliverables create frustration and damage brand trust.</p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center mb-6 text-amber-500">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Manual Tracking</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Relying on spreadsheets to track Instagram links, captions, and payments inevitably leads to human error and missed deadlines.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative z-10 py-24 px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <span className="badge-outline mb-4">FAQ</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Got Questions? We&apos;ve Got Answers</h2>
            <p className="text-base text-slate-500 max-w-xl mx-auto">
              We believe creator software should be simple, predictable, and built on trust. Here are the most common questions teams ask.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { q: "Is it free for creators to join?", a: "Absolutely. Creators can join, browse campaigns, and apply for free. Brands pay a platform fee per campaign." },
              { q: "How quickly do payouts happen?", a: "Payments are processed instantly to your UPI account once the brand approves your submitted deliverable." },
              { q: "Can I manage multiple brands?", a: "Yes, our dashboard allows you to apply to and manage active tasks from dozens of brands simultaneously." },
              { q: "Is my data and Instagram account safe?", a: "We use bank-level encryption and secure OAuth protocols. We never ask for your Instagram password." }
            ].map((faq, i) => (
              <div key={i} className="border border-slate-100 rounded-2xl bg-slate-50/50 overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-6 text-left focus:outline-none">
                  <span className="font-bold text-slate-900">{faq.q}</span>
                  {openFaq === i ? <Minus className="w-5 h-5 text-slate-400" /> : <Plus className="w-5 h-5 text-slate-400" />}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 text-slate-500 text-sm leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Bottom block */}
      <section className="py-12 px-6">
        <div className="max-w-5xl mx-auto bg-slate-900 rounded-[40px] p-12 md:p-20 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 to-transparent" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-6">Ready to Finally Focus on<br />Content, Not Coordination?</h2>
            <p className="text-slate-400 mb-10 max-w-xl mx-auto">
              Start your free creator profile now and see immediate results in brand deals and seamless UPI payouts.
            </p>
            <Link href="/signup" className="btn-secondary text-sm px-8 py-3.5">
              Apply as Creator
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-slate-100 mt-auto bg-white">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start justify-between gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="font-extrabold text-slate-900 tracking-tight text-lg">InfluenceX</span>
            </div>
            <p className="text-sm text-slate-500 max-w-xs mb-4">The Intelligent Platform for Streamlined Influencer Workflows.</p>
            <p className="text-xs text-slate-400">© 2026 InfluenceX, Inc.</p>
          </div>
          <div className="flex gap-16">
            <div>
              <p className="font-bold text-slate-900 mb-4 text-sm">Company</p>
              <div className="flex flex-col gap-3 text-sm text-slate-500">
                <Link href="#" className="hover:text-blue-600">About Us</Link>
                <Link href="#" className="hover:text-blue-600">Careers</Link>
                <Link href="#" className="hover:text-blue-600">Pricing</Link>
              </div>
            </div>
            <div>
              <p className="font-bold text-slate-900 mb-4 text-sm">Resources</p>
              <div className="flex flex-col gap-3 text-sm text-slate-500">
                <Link href="#" className="hover:text-blue-600">Support</Link>
                <Link href="#" className="hover:text-blue-600">Security</Link>
                <Link href="#" className="hover:text-blue-600">Privacy Policy</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
