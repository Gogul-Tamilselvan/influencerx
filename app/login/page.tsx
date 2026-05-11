"use client";

import Link from "next/link";
import { login } from "@/app/actions";
import { Eye, EyeOff, LayoutDashboard, Zap, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function action(fd: FormData) {
    setError(null);
    setLoading(true);
    try {
      const result = await login(fd);
      if (result?.error) {
        setError(result.error);
        setLoading(false);
      }
    } catch (err: any) {
      if (err?.message === "NEXT_REDIRECT" || err?.digest?.includes("NEXT_REDIRECT")) {
        throw err;
      }
      setError(err?.message ?? "Login failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900 font-sans">
      
      {/* Left Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[400px]">
          
          <div className="flex items-center gap-2 mb-12">
            <span className="font-extrabold text-slate-900 text-xl tracking-tight">InfluenceX</span>
          </div>

          <div className="mb-8">
            <h1 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">Welcome back!</h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Simplify your workflow and boost your brand reach with InfluenceX. Login to access your dashboard.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-2xl px-4 py-3 flex items-start gap-3 bg-red-50 border border-red-100">
              <p className="text-sm font-medium text-red-600">{error}</p>
            </div>
          )}

          <form action={action} className="space-y-4">
            <div>
              <input 
                name="email" 
                type="email" 
                required 
                placeholder="Email address" 
                className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-full text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400 font-medium" 
              />
            </div>

            <div>
              <div className="relative">
                <input 
                  name="password" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  placeholder="Password" 
                  className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-full text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400 font-medium" 
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-1 pb-3">
              <Link href="#" className="text-xs font-bold text-slate-900 hover:text-blue-600 transition-colors">
                Forgot Password?
              </Link>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-full py-3.5 text-sm font-bold transition-colors flex items-center justify-center h-12">
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Login"
              )}
            </button>
          </form>

          <p className="mt-10 text-center text-sm font-medium text-slate-500">
            Not a member?{" "}
            <Link href="/signup" className="font-bold text-slate-900 hover:text-blue-600 transition-colors">
              Apply now
            </Link>
          </p>
        </div>
      </div>

      {/* Right Panel - Illustration */}
      <div className="hidden lg:flex w-1/2 p-6">
        <div className="w-full h-full bg-[#f8fafc] rounded-[40px] flex flex-col items-center justify-center relative overflow-hidden">
          
          {/* Abstract Illustration Container */}
          <div className="relative w-full max-w-md aspect-square flex items-center justify-center">
            
            {/* Background decorative circles */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-[300px] h-[300px] border border-blue-200 rounded-full absolute" />
              <div className="w-[400px] h-[400px] border border-blue-100 rounded-full absolute" />
              <div className="w-[200px] h-[200px] bg-blue-100 rounded-full absolute" />
            </div>

            {/* Central Dashboard Element */}
            <div className="relative z-10 w-64 bg-white rounded-3xl p-6 shadow-xl shadow-blue-900/5 border border-slate-100 flex flex-col items-center text-center transform hover:-translate-y-2 transition-transform duration-500">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                <LayoutDashboard className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg mb-1">Creator Hub</h3>
              <p className="text-xs font-semibold text-slate-500 mb-6">Manage Tasks seamlessly</p>
              
              <div className="w-full flex items-center justify-between px-2">
                <span className="badge-outline">Campaigns</span>
                <div className="w-10 h-10 rounded-full border-[3px] border-emerald-100 border-t-emerald-500 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-emerald-600">84%</span>
                </div>
              </div>
            </div>

            {/* Floating Element 1 */}
            <div className="absolute top-1/4 left-10 bg-white p-3 rounded-2xl shadow-lg shadow-slate-200/50 flex items-center gap-3 animate-fade-up border border-slate-50">
              <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-500" />
              </div>
            </div>

            {/* Floating Element 2 */}
            <div className="absolute bottom-1/4 right-10 bg-white p-3 rounded-2xl shadow-lg shadow-slate-200/50 flex items-center gap-3 animate-fade-up border border-slate-50" style={{ animationDelay: "200ms" }}>
              <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
              </div>
            </div>

          </div>

          {/* Pagination dots */}
          <div className="flex items-center gap-2 mt-8">
            <div className="w-2 h-2 rounded-full bg-slate-300" />
            <div className="w-6 h-2 rounded-full bg-slate-900" />
            <div className="w-2 h-2 rounded-full bg-slate-300" />
          </div>

          {/* Footer Text */}
          <div className="absolute bottom-16 text-center max-w-sm px-6">
            <h3 className="text-2xl font-extrabold text-slate-900 mb-2">
              Make your workflow easier and organized
            </h3>
            <p className="text-sm font-medium text-slate-500">
              with InfluenceX
            </p>
          </div>

        </div>
      </div>

    </main>
  );
}
