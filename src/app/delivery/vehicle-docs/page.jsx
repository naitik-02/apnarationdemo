"use client";

import { useEffect, useState } from "react";
import { useDelivery } from "../../../context/deliveryContext";
import { useRouter } from "next/navigation";
import Loading from "@/components/loading";
import Link from "next/link";
import { Home, FileText, ArrowLeft, ChevronRight, Upload, CheckCircle2, ShieldCheck } from "lucide-react";

export default function VehicleDocsPage() {
  const router = useRouter();
  const { partnerId, setPartnerId, registrationStep, setRegistrationStep } = useDelivery();

  const [vehicleType, setVehicleType] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [ownership, setOwnership] = useState("");
  const [rcPhoto, setRcPhoto] = useState(null);
  const [drivingLicense, setDrivingLicense] = useState(null);
  const [purchaseProof, setPurchaseProof] = useState(null);
  const [evPlateType, setEvPlateType] = useState("");
  const [numberPlate, setNumberPlate] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let savedId = partnerId || localStorage.getItem("partner_id");
    if (!savedId) {
      router.push("/delivery/register");
      return;
    }
    setPartnerId(savedId);
    if (!registrationStep || registrationStep < 6) {
      router.push("/delivery/pan");
      return;
    }
    fetchVehicleType(savedId);
  }, [registrationStep]);

  async function fetchVehicleType(id) {
    try {
      const res = await fetch(`/api/Delivery/onboarding/fetch/${id}`);
      const data = await res.json();
      if (res.ok) setVehicleType(data.partner.vehicleType);
    } catch (err) { console.log(err); }
  }

  const handleFileChange = (e, setter) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!validTypes.includes(file.type)) return alert("Upload JPG, PNG, or PDF");
      if (file.size > 5 * 1024 * 1024) return alert("Max size 5MB");
      setter(file);
    }
  };

  async function handleSubmit() {
    if (vehicleType === "bicycle" || vehicleType === "none") {
      setRegistrationStep(7);
      router.push("/");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("partnerId", partnerId);
      formData.append("vehicleType", vehicleType);

      if (vehicleType === "motorcycle") {
        formData.append("vehicleNumber", vehicleNumber);
        formData.append("ownership", ownership);
        formData.append("rcPhoto", rcPhoto);
        formData.append("drivingLicense", drivingLicense);
      } else if (vehicleType === "electric-scooter") {
        formData.append("evPlateType", evPlateType);
        formData.append("ownership", ownership);
        formData.append("purchaseProof", purchaseProof);
        if (numberPlate) formData.append("numberPlate", numberPlate);
      }

      const res = await fetch("/api/Delivery/onboarding/vehicle-docs", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setRegistrationStep(7);
        router.push("/");
      } else {
        const data = await res.json();
        alert(data.message || "Upload failed");
      }
    } catch (err) { alert("Something went wrong"); }
    setLoading(false);
  }

  if (!vehicleType) return <Loading />;

  // Helper component for styled file inputs
  const FileUpload = ({ label, setter, file, id }) => (
    <div className="relative group">
      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">{label}</label>
      <div className={`relative flex items-center justify-between p-3 border-2 border-dashed rounded-xl transition-all ${file ? 'border-green-500 bg-green-50' : 'border-slate-200 group-hover:border-blue-400 bg-slate-50'}`}>
        <input 
          type="file" 
          id={id}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
          onChange={(e) => handleFileChange(e, setter)}
          accept="image/*,application/pdf"
        />
        <div className="flex items-center gap-2 overflow-hidden">
          {file ? <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" /> : <Upload className="w-4 h-4 text-slate-400 shrink-0" />}
          <span className={`text-xs font-semibold truncate ${file ? 'text-green-700' : 'text-slate-500'}`}>
            {file ? file.name : "Tap to upload (Max 5MB)"}
          </span>
        </div>
      </div>
    </div>
  );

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
             <FileText className="w-7 h-7 text-blue-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Vehicle Documents</h1>
          <p className="text-sm text-slate-500 mt-1">Final step: Securely upload your paperwork</p>
        </div>

        <div className="space-y-5">
          {/* SKIP LOGIC */}
          {(vehicleType === "bicycle" || vehicleType === "none") ? (
            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-6 text-center">
              <ShieldCheck className="w-10 h-10 text-blue-600 mx-auto mb-3" />
              <p className="text-sm text-slate-600 leading-relaxed">
                Verification complete! No documents are required for <span className="font-bold text-blue-700">{vehicleType}</span>.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Form Fields for Motorcycle / EV */}
              {vehicleType === "motorcycle" && (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Vehicle Number</label>
                    <input 
                        className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm font-semibold tracking-wider focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" 
                        placeholder="DL01AB1234" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    />
                  </div>
                  <FileUpload label="RC Photo (Front)" setter={setRcPhoto} file={rcPhoto} id="rc" />
                  <FileUpload label="Driving License" setter={setDrivingLicense} file={drivingLicense} id="dl" />
                </>
              )}

              {vehicleType === "electric-scooter" && (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">EV Type</label>
                    <select className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm appearance-none outline-none focus:border-blue-500" value={evPlateType} onChange={(e) => setEvPlateType(e.target.value)}>
                      <option value="">Select EV Plate Type</option>
                      <option value="with-number-plate">With Number Plate</option>
                      <option value="without-number-plate">Without Number Plate</option>
                    </select>
                  </div>
                  {evPlateType === "with-number-plate" && (
                    <input className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm font-semibold" placeholder="Number Plate" value={numberPlate} onChange={(e) => setNumberPlate(e.target.value.toUpperCase())} />
                  )}
                  <FileUpload label="Purchase Proof" setter={setPurchaseProof} file={purchaseProof} id="purchase" />
                </>
              )}

              {/* Ownership shared for both */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Ownership</label>
                <select className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm appearance-none outline-none focus:border-blue-500" value={ownership} onChange={(e) => setOwnership(e.target.value)}>
                  <option value="">Select Ownership</option>
                  <option value="owned">Owned</option>
                  <option value="rented">Rented</option>
                </select>
              </div>
            </div>
          )}

          <button disabled={loading} onClick={handleSubmit} className="w-full group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-semibold py-3.5 rounded-lg transition-all shadow-sm">
            <span>{loading ? "Finalizing..." : "Complete Registration"}</span>
            {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </div>

        {/* Full Progress Bar (Step 6) */}
        <div className="mt-8 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full w-full animate-pulse" />
        </div>
      </div>
      <p className="mt-6 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Step 6 of 6</p>
    </div>
  );
}