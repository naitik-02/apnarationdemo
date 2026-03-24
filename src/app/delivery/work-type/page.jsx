"use client";

import { useEffect, useState } from "react";
import { useDelivery } from "../../../context/deliveryContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, Briefcase, ArrowLeft, ChevronRight, CheckCircle2 } from "lucide-react";

export default function WorkTypePage() {
  const router = useRouter();
  const { partnerId, setPartnerId, registrationStep, setRegistrationStep } = useDelivery();

  const [workType, setWorkType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let savedId = partnerId || localStorage.getItem("partner_id");
    if (!savedId) {
      router.push("/delivery/register");
      return;
    }
    setPartnerId(savedId);
    if (!registrationStep || registrationStep < 3) {
      router.push("/delivery/city");
    }
  }, [registrationStep]);

  async function handleNext() {
    if (!workType) {
      alert("Please select work type");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/Delivery/onboarding/work-type", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerId, workType }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Something went wrong");
      } else {
        setRegistrationStep(4);
        router.push("/delivery/aadhar");
      }
    } catch (err) {
      alert("Failed to update work type");
    }
    setLoading(false);
  }

  const workOptions = [
    { id: "full_time", label: "Full-Time", sub: "Standard 8-9 hour shifts" },
    { id: "part_time", label: "Part-Time", sub: "Flexible 4-5 hour shifts" },
  ];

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
             <Briefcase className="w-7 h-7 text-blue-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Select Work Type</h1>
          <p className="text-sm text-slate-500 mt-1">Choose the schedule that fits you best</p>
        </div>

        <div className="space-y-3 mb-8">
          {workOptions.map((option) => (
            <label 
              key={option.id}
              className={`group relative flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                workType === option.id 
                ? "border-blue-600 bg-blue-50/50 shadow-sm" 
                : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-4">
                <input
                  type="radio"
                  name="workType"
                  value={option.id}
                  checked={workType === option.id}
                  onChange={(e) => setWorkType(e.target.value)}
                  className="hidden"
                />
                <div className="flex flex-col">
                  <span className={`text-sm font-bold transition-colors ${
                    workType === option.id ? "text-blue-700" : "text-slate-700"
                  }`}>
                    {option.label}
                  </span>
                  <span className="text-xs text-slate-400">{option.sub}</span>
                </div>
              </div>
              {workType === option.id && (
                <CheckCircle2 className="w-5 h-5 text-blue-600 animate-in zoom-in duration-300" />
              )}
            </label>
          ))}
        </div>

        <button 
          disabled={loading || !workType} 
          onClick={handleNext} 
          className="w-full group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-semibold py-3.5 rounded-lg transition-all shadow-sm"
        >
          <span>{loading ? "Saving Choice..." : "Continue"}</span>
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