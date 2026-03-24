"use client";

import { useEffect, useState } from "react";
import { useDelivery } from "../../../context/deliveryContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, CreditCard, ArrowLeft, ChevronRight, Upload, Check } from "lucide-react";

export default function PanPage() {
  const router = useRouter();
  const { partnerId, setPartnerId, registrationStep, setRegistrationStep } = useDelivery();

  const [panNumber, setPanNumber] = useState("");
  const [panName, setPanName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [panFile, setPanFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let savedId = partnerId || localStorage.getItem("partner_id");
    if (!savedId) {
      router.push("/delivery/register");
      return;
    }
    setPartnerId(savedId);
    if (!registrationStep || registrationStep < 5) {
      router.push("/delivery/aadhar");
    }
  }, [registrationStep]);

  const handlePanNumberChange = (e) => {
    const value = e.target.value.toUpperCase();
    if (value.length <= 10) {
      if (value.length <= 5) {
        if (/^[A-Z]*$/.test(value)) setPanNumber(value);
      } else if (value.length <= 9) {
        if (/^[A-Z]{5}\d*$/.test(value)) setPanNumber(value);
      } else {
        if (/^[A-Z]{5}\d{4}[A-Z]?$/.test(value)) setPanNumber(value);
      }
    }
  };

  const handleNameChange = (e, setter) => {
    const value = e.target.value;
    if (/^[a-zA-Z\s]*$/.test(value)) setter(value);
  };

  const handleDobChange = (e) => {
    const selectedDate = new Date(e.target.value);
    const today = new Date();
    const age = today.getFullYear() - selectedDate.getFullYear();
    const monthDiff = today.getMonth() - selectedDate.getMonth();
    if (age > 18 || (age === 18 && monthDiff >= 0)) {
      setDob(e.target.value);
    } else {
      alert("You must be at least 18 years old");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!validTypes.includes(file.type)) {
        alert("Please upload only JPG or PNG images");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("File size should not exceed 5MB");
        return;
      }
      setPanFile(file);
    }
  };

  async function handleNext() {
    if (panNumber.length !== 10 || !panName.trim() || !dob || !gender || !fatherName.trim() || !panFile) {
      return alert("Please complete all fields and upload the PAN photo");
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("partnerId", partnerId);
      formData.append("panNumber", panNumber);
      formData.append("panName", panName);
      formData.append("panDob", dob);
      formData.append("gender", gender);
      formData.append("fatherName", fatherName);
      formData.append("panPhoto", panFile);

      const res = await fetch("/api/Delivery/onboarding/pan", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to update PAN");
      } else {
        setRegistrationStep(6);
        router.push("/delivery/vehicle-docs");
      }
    } catch (err) {
      alert("Something went wrong");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">
      
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8 relative">
        
        {/* --- CARD TOP HOME ICON --- */}
        <div className="flex justify-center -mt-14 mb-6">
          <Link href="/" className="group p-3 bg-white border border-slate-200 rounded-full shadow-sm hover:shadow-md transition-all active:scale-95">
            <Home className="w-6 h-6 text-slate-500 group-hover:text-blue-600 transition-colors" />
          </Link>
        </div>

        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors mb-6 uppercase tracking-wider">
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-50 rounded-full mb-3">
             <CreditCard className="w-7 h-7 text-blue-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">PAN Verification</h1>
          <p className="text-sm text-slate-500 mt-1">Please provide your tax identification details</p>
        </div>

        <div className="space-y-4 mb-8">
          {/* PAN Number */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">PAN Number</label>
            <input
              type="text"
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm font-semibold tracking-widest placeholder:tracking-normal focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="ABCDE1234F"
              value={panNumber}
              onChange={handlePanNumberChange}
              maxLength={10}
            />
          </div>

          {/* Name on PAN */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Name on PAN Card</label>
            <input
              type="text"
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="Full name as printed on card"
              value={panName}
              onChange={(e) => handleNameChange(e, setPanName)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* DOB */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Date of Birth</label>
              <input
                type="date"
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                value={dob}
                onChange={handleDobChange}
              />
            </div>
            {/* Gender */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Gender</label>
              <select 
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Father's Name */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Father's Name</label>
            <input
              type="text"
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="As per PAN records"
              value={fatherName}
              onChange={(e) => handleNameChange(e, setFatherName)}
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">PAN Card Photo</label>
            <div className="relative group">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className={`w-full px-4 py-4 border-2 border-dashed rounded-lg flex items-center justify-center gap-2 transition-all ${panFile ? 'border-green-500 bg-green-50' : 'border-slate-300 group-hover:border-blue-400 bg-slate-50'}`}>
                {panFile ? (
                  <>
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-xs font-semibold text-green-700 truncate max-w-[200px]">{panFile.name}</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-tighter">Upload Image (Max 5MB)</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <button disabled={loading} onClick={handleNext} className="w-full group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-semibold py-3.5 rounded-lg transition-all shadow-sm">
          <span>{loading ? "Processing..." : "Continue"}</span>
          {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
        </button>

        {/* Progress Bar (Step 5) */}
        <div className="mt-8 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full w-[83%]" />
        </div>
      </div>
      <p className="mt-6 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Step 5 of 6</p>
    </div>
  );
}