"use client";
import React, { useState } from "react";
import { Store, User, Mail, Phone, ArrowRight, MapPin, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSeller } from "@/context/seller";
import { useUI } from "@/context/uiContext";

const RegisterStorePage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    storeAddress: "",
    storeName: "",
  });

  const { setSellerLoginOpen } = useUI();
  const [errors, setErrors] = useState({});
  const { createSeller, btnLoading } = useSeller();
  const router = useRouter();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Seller name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }
    if (!formData.phone.trim() || formData.phone.length !== 10) {
      newErrors.phone = "Valid 10-digit phone number is required";
    }
    if (!formData.storeName.trim()) newErrors.storeName = "Store name is required";
    if (!formData.storeAddress.trim()) newErrors.storeAddress = "Store address is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    createSeller(formData, router);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">
      
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-10 relative mt-10">
        
        <div className="flex justify-center -mt-16 md:-mt-20 mb-6">
          <Link 
            href="/" 
            className="group p-4 bg-white border border-slate-200 rounded-full shadow-sm hover:shadow-md hover:border-orange-400 transition-all active:scale-95"
          >
            <Home className="w-7 h-7 text-slate-500 group-hover:text-orange-600 transition-colors" />
          </Link>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Register Your Store
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Join our marketplace and start selling your products globally.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          {/* Section Header */}
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <div className="w-1.5 h-4 bg-orange-500 rounded-full" />
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Business Details</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Seller Name */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Seller Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Full Name"
                  className={`w-full pl-11 pr-4 py-3 bg-white border rounded-lg text-sm focus:ring-4 focus:ring-orange-500/10 outline-none transition-all ${errors.name ? "border-red-300" : "border-slate-200 focus:border-orange-500"}`}
                />
              </div>
              {errors.name && <p className="text-[10px] text-red-500 mt-1 ml-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="name@company.com"
                  className={`w-full pl-11 pr-4 py-3 bg-white border rounded-lg text-sm focus:ring-4 focus:ring-orange-500/10 outline-none transition-all ${errors.email ? "border-red-300" : "border-slate-200 focus:border-orange-500"}`}
                />
              </div>
              {errors.email && <p className="text-[10px] text-red-500 mt-1 ml-1">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="tel"
                  name="phone"
                  maxLength="10"
                  value={formData.phone}
                  onChange={(e) => handleInputChange({ target: { name: "phone", value: e.target.value.replace(/\D/g, "") }})}
                  placeholder="10-digit number"
                  className={`w-full pl-11 pr-4 py-3 bg-white border rounded-lg text-sm focus:ring-4 focus:ring-orange-500/10 outline-none transition-all ${errors.phone ? "border-red-300" : "border-slate-200 focus:border-orange-500"}`}
                />
              </div>
              {errors.phone && <p className="text-[10px] text-red-500 mt-1 ml-1">{errors.phone}</p>}
            </div>

            {/* Store Name */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Store Name</label>
              <div className="relative">
                <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  name="storeName"
                  value={formData.storeName}
                  onChange={handleInputChange}
                  placeholder="e.g. Urban Collective"
                  className={`w-full pl-11 pr-4 py-3 bg-white border rounded-lg text-sm focus:ring-4 focus:ring-orange-500/10 outline-none transition-all ${errors.storeName ? "border-red-300" : "border-slate-200 focus:border-orange-500"}`}
                />
              </div>
              {errors.storeName && <p className="text-[10px] text-red-500 mt-1 ml-1">{errors.storeName}</p>}
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Full Store Address</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 w-4 h-4 text-slate-400" />
                <textarea
                  name="storeAddress"
                  value={formData.storeAddress}
                  onChange={handleInputChange}
                  placeholder="Enter complete street address, city, and state"
                  rows="3"
                  className={`w-full pl-11 pr-4 py-3 bg-white border rounded-lg text-sm focus:ring-4 focus:ring-orange-500/10 outline-none transition-all resize-none ${errors.storeAddress ? "border-red-300" : "border-slate-200 focus:border-orange-500"}`}
                />
              </div>
              {errors.storeAddress && <p className="text-[10px] text-red-500 mt-1 ml-1">{errors.storeAddress}</p>}
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={btnLoading}
              className="w-full group flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-orange-100"
            >
              {btnLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating Account...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Register My Store <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-500">
                Already part of the community?{" "}
                <button
                  type="button"
                  onClick={() => setSellerLoginOpen(true)}
                  className="text-orange-600 font-bold hover:underline underline-offset-4"
                >
                  Login here
                </button>
              </p>
            </div>
          </div>
        </form>
      </div>

      <p className="mt-8 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] text-center max-w-sm">
        Secure Seller Registration &copy; 2026 Marketplace
      </p>
    </div>
  );
};

export default RegisterStorePage;