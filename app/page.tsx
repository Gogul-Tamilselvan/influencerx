"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Zap, Shield, TrendingUp, Users, CheckCircle, Star, Plus, Minus, IndianRupee, Briefcase, Bell, BarChart3, Sparkles, ChevronRight } from "lucide-react";

const FAQS = [
  { q: "Is it free for creators to join?", a: "Absolutely. Creators can join, browse campaigns, and apply for free. Brands pay a platform fee per campaign." },
  { q: "How quickly do payouts happen?", a: "Payments are processed to your UPI account once the brand approves your submitted deliverable — typically within 3–5 business days." },
  { q: "Can I manage multiple brand campaigns?", a: "Yes, your dashboard allows you to apply and manage active tasks from dozens of brands simultaneously." },
  { q: "Is my Instagram account safe?", a: "We use bank-level encryption. We only ask for your public Instagram profile URL — never your password." },
];

const STATS = [
  { value: "2,400+", label: "Active Creators" },
  { value: "₹1.2Cr+", label: "Paid Out" },
  { value: "340+", label: "Campaigns Run" },
  { value: "98%", label: "On-Time Delivery" },
];

const FEATURES = [
  { icon: Briefcase, color: "bg-blue-50 text-blue-600", title: "Campaign Discovery", desc: "Browse curated brand campaigns that match your niche, follower count, and location. No more cold outreach." },
  { icon: Bell, color: "bg-amber-50 text-amber-600", title: "Real-Time Notifications", desc: "Instant email & WhatsApp alerts for every campaign milestone — application accepted, work approved, payment sent." },
  { icon: IndianRupee, color: "bg-emerald-50 text-emerald-600", title: "Seamless UPI Payouts", desc: "Get paid directly to your UPI ID or bank account. Track every rupee earned inside your dashboard." },
  { icon: BarChart3, color: "bg-purple-50 text-purple-600", title: "Performance Tracking", desc: "Submit post links, captions, and screenshots. Admins review, approve, and release payment in one click." },
  { icon: Shield, color: "bg-rose-50 text-rose-600", title: "Verified & Secure", desc: "Every creator is manually reviewed by our team. Brands deal only with trusted, quality influencers." },
  { icon: Sparkles, color: "bg-indigo-50 text-indigo-600", title: "Workflow Automation", desc: "Smart automation handles status updates, reminders, and receipts so you focus on creating great content." },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Create Your Profile", desc: "Sign up, fill in your Instagram handle, niche, and follower count. Our team reviews and approves your profile within 24–72 hours." },
  { step: "02", title: "Apply to Campaigns", desc: "Browse open brand campaigns and apply in one click. Get notified immediately when a brand selects you." },
  { step: "03", title: "Create & Submit", desc: "Follow the campaign brief, post your content on Instagram, and submit the link + proof screenshots through your dashboard." },
  { step: "04", title: "Get Paid", desc: "Once the admin approves your submission, payment is processed to your UPI or bank account automatically." },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen bg-white text-slate-900 overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">

      {/* Background glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-blue-100/60 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 right-0 w-[500px] h-[400px] bg-indigo-50/50 rounded-full blur-[100px]" />
      </div>

      {/* ── NAVBAR ── */}
      <nav className="relative z-20 flex items-center justify-between px-6 md:px-16 py-5 max-w-7xl mx-auto">
        <span className="font-extrabold text-slate-900 text-xl tracking-tight">InfluenceX</span>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
          <a href="#how" className="hover:text-slate-900 transition-colors">How It Works</a>
          <a href="#faq" className="hover:text-slate-900 transition-colors">FAQ</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors px-4 py-2">Login</Link>
          <Link href="/signup" className="app-button text-sm px-5 py-2.5">Join Free</Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-16 pb-20 max-w-7xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-100 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-widest mb-8">
          <Zap className="w-3.5 h-3.5" /> India&apos;s #1 Micro-Influencer Platform
        </div>
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold leading-[1.1] tracking-tight mb-6 max-w-4xl">
          Turn Your Instagram Into a{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Revenue Stream</span>
        </h1>
        <p className="text-lg text-slate-500 mb-10 max-w-2xl leading-relaxed">
          InfluenceX connects verified micro-influencers with top brands. Apply to campaigns, submit your content, and get paid — all in one place.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link href="/signup" className="app-button px-8 py-3.5 text-base shadow-lg shadow-blue-500/20 flex items-center gap-2">
            Start Earning Today <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login" className="btn-secondary px-8 py-3.5 text-base">
            I&apos;m a Brand
          </Link>
        </div>

        {/* Dashboard Mockup */}
        <div className="mt-20 w-full max-w-5xl relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white z-10 pointer-events-none rounded-3xl" style={{ top: "70%" }} />
          <div className="bg-white/80 backdrop-blur-sm border border-slate-200 rounded-3xl shadow-2xl shadow-slate-200/80 p-4 overflow-hidden">
            {/* Browser bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-300" /><div className="w-3 h-3 rounded-full bg-amber-300" /><div className="w-3 h-3 rounded-full bg-emerald-300" />
              <div className="flex-1 mx-4 h-7 bg-slate-50 border border-slate-200 rounded-lg flex items-center px-3 gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-xs text-slate-400 font-medium">dashboard.influencex.in</span>
              </div>
            </div>
            <div className="flex gap-4 h-[340px]">
              {/* Sidebar */}
              <div className="w-44 shrink-0 flex flex-col gap-1.5">
                {["Dashboard","Campaigns","Workflow","Earnings","Settings"].map((item, i) => (
                  <div key={item} className={`h-9 rounded-xl flex items-center px-3 gap-2 text-xs font-bold ${i === 0 ? "bg-blue-600 text-white" : "text-slate-400"}`}>
                    <div className={`w-2 h-2 rounded-full ${i === 0 ? "bg-white/60" : "bg-slate-200"}`} />
                    {item}
                  </div>
                ))}
              </div>
              {/* Content */}
              <div className="flex-1 flex flex-col gap-4">
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: "Total Earnings", val: "₹48,500", color: "bg-emerald-50 text-emerald-600" },
                    { label: "Active Tasks", val: "3", color: "bg-blue-50 text-blue-600" },
                    { label: "Completed", val: "12", color: "bg-indigo-50 text-indigo-600" },
                    { label: "Pending Pay", val: "₹8,000", color: "bg-amber-50 text-amber-600" },
                  ].map(c => (
                    <div key={c.label} className="bg-white border border-slate-100 rounded-xl p-3 shadow-sm">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2">{c.label}</p>
                      <p className={`text-lg font-black ${c.color.split(" ")[1]}`}>{c.val}</p>
                    </div>
                  ))}
                </div>
                <div className="flex-1 bg-white border border-slate-100 rounded-xl shadow-sm p-4">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-bold text-slate-800">Active Campaigns</p>
                    <div className="h-5 w-16 bg-blue-50 rounded-full" />
                  </div>
                  {["Summer Offer — Zara India", "Product Launch — BoAt", "Festival — Myntra"].map((c, i) => (
                    <div key={c} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                          <Briefcase className="w-3.5 h-3.5 text-blue-500" />
                        </div>
                        <span className="text-xs font-semibold text-slate-700">{c}</span>
                      </div>
                      <span className={`text-[9px] font-black px-2 py-1 rounded-full ${i === 0 ? "bg-amber-50 text-amber-600" : i === 1 ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"}`}>
                        {i === 0 ? "Action Needed" : i === 1 ? "In Review" : "Approved"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="relative z-10 py-16 px-6 bg-slate-900">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map(s => (
            <div key={s.label} className="text-center">
              <p className="text-4xl font-black text-white mb-1">{s.value}</p>
              <p className="text-sm font-medium text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="relative z-10 py-28 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-widest border border-blue-100 mb-4">Features</span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">Everything You Need to Succeed</h2>
            <p className="text-slate-500 max-w-xl mx-auto">From campaign discovery to getting paid, InfluenceX handles every step of the influencer workflow.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="group p-8 rounded-3xl border border-slate-100 bg-white hover:border-blue-200 hover:shadow-lg hover:shadow-blue-50 transition-all duration-300 hover:-translate-y-1">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${f.color}`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="relative z-10 py-28 px-6 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-widest border border-indigo-100 mb-4">Process</span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">From Signup to Payout in 4 Steps</h2>
            <p className="text-slate-500 max-w-xl mx-auto">We&apos;ve removed all the friction. Your journey from creator to earner is straightforward and transparent.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="flex gap-6 p-8 rounded-3xl bg-white border border-slate-100 shadow-sm">
                <div className="shrink-0">
                  <span className="text-5xl font-black text-slate-100 leading-none">{step.step}</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF ── */}
      <section className="relative z-10 py-28 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-bold uppercase tracking-widest border border-amber-100 mb-4">
              <Star className="w-3.5 h-3.5" /> Creator Stories
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">Real Creators. Real Results.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: "Priya Sharma", handle: "@priya.creates", niche: "Lifestyle", earning: "₹32,000", quote: "Got my first brand deal within a week! The platform is super clean and payments arrive on time, every time.", avatar: "PS" },
              { name: "Rahul Verma", handle: "@rahul.v", niche: "Tech & Gaming", earning: "₹58,000", quote: "Applied to 5 campaigns in one go. Managing everything from one dashboard instead of endless DMs is a game-changer.", avatar: "RV" },
              { name: "Meera Nair", handle: "@meera.nair_", niche: "Food & Travel", earning: "₹24,500", quote: "The admin team is so responsive. My submissions get reviewed quickly and the payout process is completely transparent.", avatar: "MN" },
            ].map(t => (
              <div key={t.name} className="p-8 rounded-3xl border border-slate-100 bg-slate-50/50 flex flex-col gap-6">
                <div className="flex">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black text-sm shrink-0">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.handle} · {t.niche}</p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-xs text-slate-400">Earned</p>
                    <p className="text-sm font-black text-emerald-600">{t.earning}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="relative z-10 py-28 px-6 bg-slate-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-widest border border-slate-200 mb-4">FAQ</span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">Got Questions?</h2>
            <p className="text-slate-500 max-w-xl mx-auto">We believe creator software should be simple, predictable, and built on trust.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-sm">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-6 text-left">
                  <span className="font-bold text-slate-900 pr-4">{faq.q}</span>
                  {openFaq === i ? <Minus className="w-5 h-5 text-blue-500 shrink-0" /> : <Plus className="w-5 h-5 text-slate-400 shrink-0" />}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 text-slate-500 text-sm leading-relaxed border-t border-slate-50 pt-4">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative z-10 py-16 px-6">
        <div className="max-w-5xl mx-auto relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-[40px] p-14 md:p-20 text-center">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 50% 50%, #3b82f6 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-blue-500/20 rounded-full blur-[80px]" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-blue-300 text-xs font-bold uppercase tracking-widest mb-8">
              <Sparkles className="w-3.5 h-3.5" /> Free to Join
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
              Ready to Start Earning<br />From Your Influence?
            </h2>
            <p className="text-slate-400 mb-10 max-w-xl mx-auto text-lg">
              Join 2,400+ creators already earning with top Indian brands. Your profile is reviewed within 72 hours.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup" className="px-10 py-4 rounded-2xl bg-white text-slate-900 font-black text-sm hover:bg-blue-50 transition-colors shadow-xl flex items-center gap-2">
                Create Free Account <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/login" className="px-10 py-4 rounded-2xl border border-white/20 text-white font-bold text-sm hover:bg-white/10 transition-colors">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 py-16 px-6 border-t border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between gap-12 mb-12">
            <div className="max-w-xs">
              <span className="font-extrabold text-slate-900 text-xl tracking-tight block mb-3">InfluenceX</span>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">The intelligent platform for streamlined influencer marketing workflows across India.</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-orange-400 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-white">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                  </svg>
                </div>
                <span className="text-sm text-slate-500">@influencex.in</span>
              </div>
            </div>
            <div className="flex gap-16 flex-wrap">
              <div>
                <p className="font-bold text-slate-900 mb-4 text-sm">Platform</p>
                <div className="flex flex-col gap-3 text-sm text-slate-500">
                  <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
                  <a href="#how" className="hover:text-blue-600 transition-colors">How It Works</a>
                  <Link href="/signup" className="hover:text-blue-600 transition-colors">Join as Creator</Link>
                </div>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-4 text-sm">Company</p>
                <div className="flex flex-col gap-3 text-sm text-slate-500">
                  <a href="#" className="hover:text-blue-600 transition-colors">About Us</a>
                  <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
                  <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
                </div>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-4 text-sm">Support</p>
                <div className="flex flex-col gap-3 text-sm text-slate-500">
                  <a href="#faq" className="hover:text-blue-600 transition-colors">FAQ</a>
                  <a href="#" className="hover:text-blue-600 transition-colors">Contact Us</a>
                  <Link href="/login" className="hover:text-blue-600 transition-colors">Admin Login</Link>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400">© 2026 InfluenceX, Inc. All rights reserved.</p>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-xs text-slate-500 font-medium">Trusted by creators across India</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
