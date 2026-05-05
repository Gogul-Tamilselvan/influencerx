import Link from "next/link";
import { Mail, ArrowRight, Zap } from "lucide-react";

export default function SignupSuccessPage() {
  return (
    <main className="min-h-screen bg-[#F2F5FC] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
            <Zap className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-xl">InfluenceX</span>
        </div>

        <div className="app-card text-center py-10 px-8">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Sign Up Successful!</h1>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">
            We've sent a verification link to your email address. Please check your inbox and verify your email to continue.
          </p>

          <Link href="/login" className="app-button w-full flex items-center justify-center gap-2">
            Proceed to Login <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
