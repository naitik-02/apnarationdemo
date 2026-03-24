"use client";
import React, { useState, useEffect } from "react";
import { X, Bike, Smartphone, ShieldCheck, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDelivery } from "@/context/deliveryContext";
import { useUI } from "@/context/uiContext";
import Loading from "@/components/loading";

const DeliveryPartnerLoginModal = () => {
  const { deliveryLoginOpen, setDeliveryLoginOpen } = useUI();
  const [step, setStep] = useState("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(0);

  const router = useRouter();
  const { requestOtp, verifyOtp, btnLoading, partner, isAuth, loading } = useDelivery();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  useEffect(() => {
    if (partner && isAuth && deliveryLoginOpen) {
      resetAndClose();
      router.push("/delivery-partner");
    }
  }, [partner, isAuth, deliveryLoginOpen]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const resetAndClose = () => {
    setDeliveryLoginOpen(false);
    setStep("mobile");
    setMobile("");
    setOtp("");
    setCountdown(0);
  };

  const handleContinue = async () => {
    if (mobile.length !== 10) {
      alert("Enter valid 10-digit number");
      return;
    }
    const otpValue = await requestOtp(mobile);
    if (otpValue?.success) {
      alert("OTP: " + otpValue?.otp);
      setStep("otp");
      setCountdown(300);
    }
  };

  const handleLogin = async () => {
    if (otp.length !== 6) {
      alert("Enter valid OTP");
      return;
    }
    const res = await verifyOtp(mobile, otp, router);
    if (!res?.success) {
      setOtp("");
    } else {
      resetAndClose();
      router.push("/delivery-partner");
    }
  };

  if (!deliveryLoginOpen) return null;
  if (loading) return <Loading />;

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
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-50 rounded-full mb-4">
            {step === "mobile" ? (
              <Bike className="w-7 h-7 text-blue-600" />
            ) : (
              <ShieldCheck className="w-7 h-7 text-green-600" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Partner Login</h1>
          <p className="text-sm text-slate-500 mt-2 text-balance leading-relaxed">
            {step === "mobile" 
              ? "Access your delivery dashboard" 
              : `Enter the code sent to +91 ${mobile}`}
          </p>
        </div>

        {/* Form Content */}
        {step === "mobile" ? (
          <div className="space-y-6">
            <div className="relative">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">
                Registered Mobile
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 font-medium text-sm border-r border-slate-200 pr-3">+91</span>
                <input
                  type="tel"
                  maxLength="10"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  placeholder="00000 00000"
                  className="w-full pl-16 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 placeholder:text-slate-300 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all"
                />
              </div>
            </div>
            
            <button
              onClick={handleContinue}
              disabled={mobile.length !== 10 || btnLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white text-sm font-bold py-3.5 rounded-lg shadow-lg shadow-blue-100 disabled:shadow-none transition-all active:scale-[0.98]"
            >
              {btnLoading ? "Sending OTP..." : "Continue"}
            </button>

            <div className="pt-2 text-center border-t border-slate-100">
              <Link
                href="/delivery/register"
                onClick={resetAndClose}
                className="text-xs text-blue-600 font-bold hover:text-blue-700 uppercase tracking-tighter"
              >
                New partner? Join the fleet
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">
                6-Digit OTP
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
                  {countdown > 0 ? `Expires in ${formatTime(countdown)}` : "Expired"}
                </p>
                <button
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold uppercase tracking-tight disabled:text-slate-300"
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
                <ArrowLeft className="w-4 h-4 mx-auto" />
              </button>
              <button
                onClick={handleLogin}
                disabled={otp.length !== 6 || btnLoading}
                className="flex-[4] bg-green-600 hover:bg-green-700 disabled:bg-slate-200 text-white text-xs font-bold py-3.5 rounded-lg shadow-lg shadow-green-100 disabled:shadow-none transition-all active:scale-[0.98]"
              >
                {btnLoading ? "Verifying..." : "Verify & Login"}
              </button>
            </div>
          </div>
        )}

        {/* Footer Legal */}
        <p className="text-[10px] text-slate-400 text-center mt-8 leading-relaxed">
          Secure Login for Delivery Partners. <br />
          <a href="#" className="text-slate-900 font-bold hover:underline">Terms of Service</a>
        </p>
      </div>
    </div>
  );
};

export default DeliveryPartnerLoginModal;