"use client";
import React, { useEffect, useState } from "react";
import {
  Mail,
  Lock,
  Shield,
  Eye,
  EyeOff,
  Home,
  ArrowRight,
} from "lucide-react";
import { useUser } from "@/context/user";
import { useRouter } from "next/navigation";
import Loading from "@/components/loading";
import Link from "next/link";

const DashboardLogin = () => {
  const [email, setEmail] = useState("admin5@gmail.com");
  const [password, setPassword] = useState("admin5");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const {
    dashboardLogin,
    btnLoading,
    dashUser,
    isDashAuth,
    adminLoading,
  } = useUser();

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please fill in all fields");
      return;
    }
    if (!email.includes("@")) {
      alert("Please enter a valid email address");
      return;
    }
    await dashboardLogin(email, password, router);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  if (adminLoading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">

      {/* Page card */}
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-10 relative mt-10">

        {/* Floating top icon */}
        <div className="flex justify-center -mt-16 md:-mt-20 mb-6">
          <Link
            href="/"
            className="group p-4 bg-white border border-slate-200 rounded-full shadow-sm hover:shadow-md hover:border-orange-400 transition-all active:scale-95"
          >
            <Home className="w-7 h-7 text-slate-500 group-hover:text-orange-600 transition-colors" />
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Dashboard Login
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Sign in to access your dashboard
          </p>
        </div>

        {/* Section label */}
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100 mb-6">
          <div className="w-1.5 h-4 bg-orange-500 rounded-full" />
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Credentials
          </h2>
        </div>

        <div className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter your email address"
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-lg text-sm focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all text-slate-900 placeholder-slate-300"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter your password"
                className="w-full pl-11 pr-10 py-3 bg-white border border-slate-200 rounded-lg text-sm focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all text-slate-900 placeholder-slate-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Submit button */}
          <div className="pt-2">
            <button
              onClick={handleLogin}
              disabled={!email || !password || btnLoading}
              className="w-full group flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-orange-100"
            >
              {btnLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign in to Dashboard{" "}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-500">
            By signing in, you agree to our{" "}
            <a href="#" className="text-orange-600 font-bold hover:underline underline-offset-4">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="text-orange-600 font-bold hover:underline underline-offset-4">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>

      <p className="mt-8 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] text-center max-w-sm">
        Secure Dashboard Access &copy; 2026
      </p>
    </div>
  );
};

export default DashboardLogin;