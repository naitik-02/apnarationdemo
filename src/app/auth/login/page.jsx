"use client";
import React, { useState, useEffect } from "react";
import { X, Smartphone, ShieldCheck, ArrowLeft } from "lucide-react";
import { useUser } from "@/context/user";
import { useUI } from "@/context/uiContext";
import { useRouter } from "next/navigation";

const LoginModal = () => {
  const { loginOpen, setLoginOpen,redirectPath, setRedirectPath } = useUI();
  const [step, setStep] = useState("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(0);

  const { requestOtp, verifyOtp, btnLoading, isAuth, user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const resetAndClose = () => {
    setLoginOpen(false);
    setStep("mobile");
    setMobile("");
    setOtp("");
    setCountdown(0);
  };

  const handleContinue = async () => {
    if (mobile.length !== 10) {
      alert("Please enter a valid 10-digit mobile number");
      return;
    }
    const otp = await requestOtp(mobile);
    if (otp) {
      setStep("otp");
      alert(`Otp: ${otp}`);
      setCountdown(300);
    }
  };

 const handleLogin = async () => {
  if (otp.length !== 6) {
    alert("Please enter a valid 6-digit OTP");
    return;
  }

  const res = await verifyOtp(mobile, otp, router);

  if (!res?.success) {
    setOtp("");
  } else {
    resetAndClose();
    if (redirectPath) {
      router.push(redirectPath); 
      setRedirectPath(null);    
    }
  }
};

  useEffect(() => {
    if (user && isAuth) {
      resetAndClose();
    }
  }, [user, isAuth]);

  if (!loginOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={resetAndClose} 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-sm bg-white rounded-xl shadow-2xl border border-slate-100 p-8 z-10 transform transition-all">
        
        {/* Close Button */}
        <button
          onClick={resetAndClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-orange-50 rounded-full mb-4">
            {step === "mobile" ? (
              <Smartphone className="w-7 h-7 text-orange-600" />
            ) : (
              <ShieldCheck className="w-7 h-7 text-green-600" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {step === "mobile" ? "Welcome Back" : "Verify OTP"}
          </h1>
          <p className="text-sm text-slate-500 mt-2 text-balance leading-relaxed">
            {step === "mobile"
              ? "Enter your mobile number to access your account"
              : `Enter the 6-digit code sent to +91 ${mobile}`}
          </p>
        </div>

        {/* Form Content */}
        {step === "mobile" ? (
          <div className="space-y-6">
            <div className="relative">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">
                Mobile Number
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 font-medium text-sm border-r border-slate-200 pr-3">+91</span>
                <input
                  type="tel"
                  maxLength="10"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  placeholder="00000 00000"
                  className="w-full pl-16 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 placeholder:text-slate-300 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 focus:bg-white outline-none transition-all"
                />
              </div>
            </div>
            
            <button
              onClick={handleContinue}
              disabled={mobile.length !== 10 || btnLoading}
              className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 text-white text-sm font-bold py-3.5 rounded-lg shadow-lg shadow-orange-200 disabled:shadow-none transition-all active:scale-[0.98]"
            >
              {btnLoading ? "Sending OTP..." : "Get OTP"}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">
                Security Code
              </label>
              <input
                type="text"
                maxLength="6"
                value={otp}
                autoFocus
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-center text-2xl tracking-[0.5em] font-bold text-slate-900 placeholder:text-slate-200 focus:ring-4 focus:ring-green-500/10 focus:border-green-500 focus:bg-white outline-none transition-all"
              />
              
              <div className="flex justify-between items-center mt-4 px-1">
                <p className={`text-xs font-medium ${countdown > 0 ? "text-slate-400" : "text-red-500"}`}>
                  {countdown > 0 ? `Expires in ${formatTime(countdown)}` : "Code Expired"}
                </p>
                <button
                  className="text-xs text-orange-600 hover:text-orange-700 font-bold uppercase tracking-tight disabled:text-slate-300 transition-colors"
                  onClick={handleContinue}
                  disabled={btnLoading || countdown > 0}
                >
                  Resend Code
                </button>
              </div>
            </div>

            <div className="flex gap-3">
               <button
                onClick={() => setStep("mobile")}
                className="flex-1 border border-slate-200 text-slate-600 text-xs font-bold py-3.5 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Change Number
              </button>
              <button
                onClick={handleLogin}
                disabled={otp.length !== 6 || btnLoading}
                className="flex-[2] bg-green-600 hover:bg-green-700 disabled:bg-slate-200 text-white text-xs font-bold py-3.5 rounded-lg shadow-lg shadow-green-100 disabled:shadow-none transition-all active:scale-[0.98]"
              >
                {btnLoading ? "Verifying..." : "Verify & Login"}
              </button>
            </div>
          </div>
        )}

        {/* Footer Legal */}
        <p className="text-[10px] text-slate-400 text-center mt-8 leading-relaxed">
          By proceeding, you agree to our{" "}
          <a href="#" className="text-slate-900 font-bold hover:underline">Terms</a>{" "}
          &{" "}
          <a href="#" className="text-slate-900 font-bold hover:underline">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
};

export default LoginModal;