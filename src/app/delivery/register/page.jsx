"use client";

import { useState, useEffect } from "react";
import { useDelivery } from "../../../context/deliveryContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, User, ChevronRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { setPartnerId, setRegistrationStep } = useDelivery();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedId = localStorage.getItem("partner_id");
    if (savedId) {
      setPartnerId(savedId);
      router.push("/delivery/vehicle");
    }
  }, []);

  const handleNameChange = (e) => {
    const value = e.target.value;
    if (/^[a-zA-Z\s]*$/.test(value)) setName(value);
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= 10) setPhone(value);
  };

  async function handleRegister() {
    if (!name.trim()) return alert("Please enter your full name");
    if (phone.length !== 10) return alert("Phone number must be 10 digits");

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("phone", phone);

      const res = await fetch("/api/Delivery/onboarding/register", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Registration failed");
        setLoading(false);
        return;
      }

      setPartnerId(data.partnerId);
      localStorage.setItem("partner_id", data.partnerId);
      setRegistrationStep(1);
      router.push("/delivery/vehicle");
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-10">
      
      {/* --- MAIN CARD --- */}
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8 relative">
        
        {/* --- CARD TOP HOME ICON --- */}
        <div className="flex justify-center -mt-12 mb-6">
            <Link 
              href="/" 
              className="group p-3 bg-white border border-slate-200 rounded-full shadow-sm hover:shadow-md hover:border-blue-400 transition-all active:scale-95"
            >
              <Home className="w-6 h-6 text-slate-500 group-hover:text-blue-600 transition-colors" />
            </Link>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Partner Onboarding</h1>
          <p className="text-sm text-slate-500 mt-1">Step 1: Create your profile</p>
        </div>

        <div className="space-y-5">
          {/* Name Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5 ml-1">
              Full Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none transition-all"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChange={handleNameChange}
            />
          </div>

          {/* Phone Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5 ml-1">
              Phone Number
            </label>
            <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-500 text-sm font-medium">+91</span>
                <input
                    type="tel"
                    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm tracking-wide focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none transition-all"
                    placeholder="00000 00000"
                    value={phone}
                    onChange={handlePhoneChange}
                />
            </div>
          </div>

          <button
            disabled={loading || !name || phone.length !== 10}
            onClick={handleRegister}
            className="w-full group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-semibold py-3.5 rounded-lg transition-all shadow-sm mt-2"
          >
            <span>{loading ? "Processing..." : "Continue"}</span>
            {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </div>

        <div className="mt-8 w-full bg-slate-100 h-1 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full w-[16%]" />
        </div>
      </div>

      <p className="mt-6 text-xs text-slate-400 font-medium uppercase tracking-widest">
        Secure Registration
      </p>
    </div>
  );
}