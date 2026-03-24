"use client";
import { useEffect, useState } from "react";
import { useDelivery } from "../../../context/deliveryContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, MapPin, ArrowLeft, ChevronRight } from "lucide-react";
import axios from "axios";

export default function CityPage() {
  const router = useRouter();
  const { partnerId, setPartnerId, registrationStep, setRegistrationStep } = useDelivery();

  const [state, setState] = useState("");
  const [stateId, setStateId] = useState("");
  const [district, setDistrict] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [postoffice, setPostoffice] = useState("");
  const [postOfficeId, setPostOfficeId] = useState("");
  const [pincode, setPincode] = useState("");
  const [pincodeId, setPincodeId] = useState("");

  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [postOffices, setPostOffices] = useState([]);
  const [pincodes, setPincodes] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let savedId = partnerId || localStorage.getItem("partner_id");
    if (!savedId) {
      router.push("/delivery/register");
      return;
    }
    setPartnerId(savedId);
    if (!registrationStep || registrationStep < 2) {
      router.push("/delivery/vehicle");
    }
  }, [registrationStep]);

  useEffect(() => { fetchStates(); }, []);

  const fetchStates = async () => {
    try {
      const res = await axios.get("/api/Admin/e-commerce/location-managemanet/states");
      setStates(res.data);
    } catch (err) { console.error("Error fetching states:", err); }
  };

  const fetchDistricts = async (stateId) => {
    if (!stateId) return;
    try {
      const res = await axios.get(`/api/Admin/e-commerce/location-managemanet/districts/fetch?stateId=${stateId}`);
      setDistricts(res.data);
    } catch (err) { console.error("Error fetching districts:", err); }
  };

  const fetchPostOffices = async (districtId) => {
    if (!districtId) return;
    try {
      const res = await axios.get(`/api/Admin/e-commerce/location-managemanet/postoffices/fetch?districtId=${districtId}`);
      setPostOffices(res.data);
    } catch (err) { console.error("Error fetching post offices:", err); }
  };

  const fetchPincodes = async (postOfficeId) => {
    if (!postOfficeId) return;
    try {
      const res = await axios.get(`/api/Admin/e-commerce/location-managemanet/pincodes/fetch?postOfficeId=${postOfficeId}`);
      setPincodes(res.data);
    } catch (err) { console.error("Error fetching pincodes:", err); }
  };

  const handleStateChange = (selectedId, selectedName) => {
    setStateId(selectedId); setState(selectedName);
    setDistrictId(""); setDistrict(""); setPostOfficeId(""); setPostoffice(""); setPincodeId(""); setPincode("");
    setDistricts([]); setPostOffices([]); setPincodes([]);
    if (selectedId) fetchDistricts(selectedId);
  };

  const handleDistrictChange = (selectedId, selectedName) => {
    setDistrictId(selectedId); setDistrict(selectedName);
    setPostOfficeId(""); setPostoffice(""); setPincodeId(""); setPincode("");
    setPostOffices([]); setPincodes([]);
    if (selectedId) fetchPostOffices(selectedId);
  };

  const handlePostOfficeChange = (selectedId, selectedName) => {
    setPostOfficeId(selectedId); setPostoffice(selectedName);
    setPincodeId(""); setPincode(""); setPincodes([]);
    if (selectedId) fetchPincodes(selectedId);
  };

  const handlePincodeChange = (selectedId, selectedCode) => {
    setPincodeId(selectedId); setPincode(selectedCode);
  };

  async function handleNext() {
    if (!state || !district || !postoffice || !pincode) {
      alert("Please fill all location fields");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/Delivery/onboarding/city", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerId, state, stateId, district, districtId, postoffice, postOfficeId, pincode, pincodeId }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.message); } 
      else { setRegistrationStep(3); router.push("/delivery/work-type"); }
    } catch (err) { alert("Something went wrong"); }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">
      
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8 relative">
        
        {/* --- TOP HOME ICON --- */}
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
             <MapPin className="w-7 h-7 text-blue-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Service Location</h1>
          <p className="text-sm text-slate-500 mt-1 text-balance">Where would you like to perform deliveries?</p>
        </div>

        <div className="grid grid-cols-1 gap-4 mb-8">
          {/* Country (Read Only) */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Country</label>
            <input type="text" value="India" readOnly className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500 cursor-not-allowed font-medium" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* State */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">State</label>
              <select className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer"
                value={stateId} onChange={(e) => handleStateChange(e.target.value, e.target.options[e.target.selectedIndex].text)}>
                <option value="">Select</option>
                {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            {/* District */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">District</label>
              <select className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all disabled:bg-slate-50 disabled:text-slate-400"
                value={districtId} disabled={!stateId} onChange={(e) => handleDistrictChange(e.target.value, e.target.options[e.target.selectedIndex].text)}>
                <option value="">Select</option>
                {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>

          {/* Post Office */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Post Office</label>
            <select className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all disabled:opacity-50"
              value={postOfficeId} disabled={!districtId} onChange={(e) => handlePostOfficeChange(e.target.value, e.target.options[e.target.selectedIndex].text)}>
              <option value="">Select Post Office</option>
              {postOffices.map((po) => <option key={po.id} value={po.id}>{po.name}</option>)}
            </select>
          </div>

          {/* Pincode */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Pincode</label>
            <select className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all disabled:opacity-50"
              value={pincodeId} disabled={!postOfficeId} onChange={(e) => handlePincodeChange(e.target.value, e.target.options[e.target.selectedIndex].text)}>
              <option value="">Select Pincode</option>
              {pincodes.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
            </select>
          </div>
        </div>

        <button disabled={loading} onClick={handleNext} className="w-full group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-semibold py-3.5 rounded-lg transition-all shadow-sm">
          <span>{loading ? "Saving Location..." : "Continue"}</span>
          {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
        </button>
        <div className="mt-8 w-full bg-slate-100 h-1 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full w-[50%]" />
        </div>
      </div>
      <p className="mt-6 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Step 3 of 6</p>
    </div>
  );
}