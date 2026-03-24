"use client";

import { useEffect, useState } from "react";
import { useDelivery } from '../../../context/deliveryContext';
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, Bike, ChevronRight, CheckCircle2 } from "lucide-react";

export default function VehiclePage() {
  const router = useRouter();
  const { partnerId, setPartnerId, registrationStep, setRegistrationStep } = useDelivery();

  const [vehicleType, setVehicleType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let savedId = partnerId || localStorage.getItem("partner_id");
    if (!savedId) {
      router.push("/delivery/onboarding/register");
    } else {
      setPartnerId(savedId);
    }
  }, []);

  async function handleNext() {
    if (!vehicleType) {
      alert("Please select a vehicle type");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/Delivery/onboarding/vehicle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerId, vehicleType }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message);
      } else {
        setRegistrationStep(2);
        router.push("/delivery/city");
      }
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    }
    setLoading(false);
  }

  const vehicles = [
    { id: "motorcycle", label: "Motorcycle" },
    { id: "bicycle", label: "Bicycle" },
    { id: "electric-scooter", label: "Electric Scooter" },
    { id: "none", label: "I don't have a vehicle" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-10">
      
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8 relative">
        
        <div className="flex justify-center -mt-12 mb-6">
            <Link 
              href="/" 
              className="group p-3 bg-white border border-slate-200 rounded-full shadow-sm hover:shadow-md hover:border-blue-400 transition-all active:scale-95"
            >
              <Home className="w-6 h-6 text-slate-500 group-hover:text-blue-600 transition-colors" />
            </Link>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-50 rounded-full mb-3">
             <Bike className="w-7 h-7 text-blue-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Select Vehicle</h1>
          <p className="text-sm text-slate-500 mt-1">Which vehicle will you use for deliveries?</p>
        </div>

        <div className="space-y-3 mb-8">
          {vehicles.map((item) => (
            <label 
              key={item.id}
              className={`group relative flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                vehicleType === item.id 
                ? "border-blue-600 bg-blue-50/50 shadow-sm" 
                : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="vehicle"
                  value={item.id}
                  checked={vehicleType === item.id}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="hidden" // Hidden because we use the parent label for styling
                />
                <span className={`text-sm font-semibold transition-colors ${
                  vehicleType === item.id ? "text-blue-700" : "text-slate-600"
                }`}>
                  {item.label}
                </span>
              </div>
              {vehicleType === item.id && (
                <CheckCircle2 className="w-5 h-5 text-blue-600 animate-in zoom-in duration-300" />
              )}
            </label>
          ))}
        </div>

        <button
          disabled={loading || !vehicleType}
          onClick={handleNext}
          className="w-full group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-semibold py-3.5 rounded-lg transition-all shadow-sm"
        >
          <span>{loading ? "Saving..." : "Continue"}</span>
          {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
        </button>

        {/* Progress Bar (Step 2) */}
        <div className="mt-8 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full w-[33%]" />
        </div>
      </div>

      <p className="mt-6 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
        Step 2 of 6
      </p>
    </div>
  );
}