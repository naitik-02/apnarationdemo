"use client";

import { useEffect, useState } from "react";
import { useDelivery } from "../../../context/deliveryContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, IdCard, ArrowLeft, ChevronRight, Lock } from "lucide-react";

export default function AadharPage() {
  const router = useRouter();
  const { partnerId, setPartnerId, registrationStep, setRegistrationStep } = useDelivery();

  const [aadhar, setAadhar] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let savedId = partnerId || localStorage.getItem("partner_id");
    if (!savedId) {
      router.push("/delivery/register");
      return;
    }
    setPartnerId(savedId);
    if (!registrationStep || registrationStep < 4) {
      router.push("/delivery/work-type");
    }
  }, [registrationStep]);

  async function handleNext() {
    if (!aadhar || aadhar.length !== 12) {
      alert("Please enter a valid 12-digit Aadhaar number");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/Delivery/onboarding/aadhaar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerId, aadharNumber: aadhar }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to update Aadhaar");
      } else {
        setRegistrationStep(5);
        router.push("/delivery/pan");
      }
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">
      
      {/* --- MAIN CARD --- */}
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8 relative">
        
        {/* --- CARD TOP HOME ICON --- */}
        <div className="flex justify-center -mt-14 mb-6">
          <Link 
            href="/" 
            className="group p-3 bg-white border border-slate-200 rounded-full shadow-sm hover:shadow-md hover:border-blue-400 transition-all active:scale-95"
          >
            <Home className="w-6 h-6 text-slate-500 group-hover:text-blue-600 transition-colors" />
          </Link>
        </div>

        <button 
          onClick={() => router.back()} 
          className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors mb-6 uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-50 rounded-full mb-3">
             <IdCard className="w-7 h-7 text-blue-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Identity Verification</h1>
          <p className="text-sm text-slate-500 mt-1 text-balance">Enter your 12-digit Aadhaar number for background check.</p>
        </div>

        <div className="space-y-5 mb-8">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
              Aadhaar Number
            </label>
            <input
              type="text"
              inputMode="numeric"
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-lg font-semibold tracking-[0.2em] placeholder:tracking-normal placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="0000 0000 0000"
              value={aadhar}
              onChange={(e) => setAadhar(e.target.value.replace(/\D/g, ""))}
              maxLength={12}
            />
            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-400 font-medium bg-slate-50 p-2 rounded-lg border border-slate-100">
              <Lock className="w-3 h-3 text-slate-400" />
              <span>Your Aadhaar details are encrypted and stored securely.</span>
            </div>
          </div>
        </div>

        <button 
          disabled={loading || aadhar.length !== 12} 
          onClick={handleNext} 
          className="w-full group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-semibold py-3.5 rounded-lg transition-all shadow-sm"
        >
          <span>{loading ? "Verifying..." : "Continue"}</span>
          {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
        </button>

        {/* Progress Bar (Step 4) */}
        <div className="mt-8 w-full bg-slate-100 h-1 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full w-[66%]" />
        </div>
      </div>

      <p className="mt-6 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Step 4 of 6</p>
    </div>
  );
}