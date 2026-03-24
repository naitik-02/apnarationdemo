"use client";
import React, { useState, useEffect } from "react";
import {
  Edit,
  Save,
  X,
  User,
  MapPin,
  FileText,
  Store,
  Phone,
  Mail,
  CreditCard,
  Upload,
  Eye,
  Camera,
  CheckCircle,
  Clock,
  XCircle,
  SkipBack,
} from "lucide-react";
import { useSeller } from "@/context/seller";
import Loading from "@/components/loading";
import Location from "@/components/(seller)/location/page";

const SellerProfile = () => {
  const {
    seller,
    updateSellerGeneral,
    updateSellerLocation,
    updateSellerKycDocs,
    btnLoading,
    updateSellerStatus,
  } = useSeller();
  const [activeTab, setActiveTab] = useState("general");
  const [editMode, setEditMode] = useState({
    general: false,
    location: false,
    kyc: false,
  });
  const [formData, setFormData] = useState({});
  console.log("selllerrrrr",seller)

  useEffect(() => {
    if (seller) {
      setFormData({
        name: seller.name || "",
        email: seller.email || "",
        phone: seller.phone || "",
        storeName: seller.storeName || "",
        storeAddress: seller.storeAddress || "",
        postoffice: seller.postoffice || "",
        district: seller.district || "",
        state: seller.state || "",
        pincode: seller.pincode || "",
        latitude: seller.latitude || "",
        longitude: seller.longitude || "",
        panCard_No: seller.panCard_No || "",
        aadhaarCard_No: seller.aadhaarCard_No || "",
        panImg: seller.panCard_Image?.split(",") || [],
        aadhaarImg: seller.aadhaarCard_Image?.split(",") || [],
        kycStatus: seller.kycStatus || "pending",
        storeStatus: seller.storeStatus || "closed",
      });
    }
  }, [seller]);

  const handleImageUpload = (field, files, index = null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageField = field.includes("pan") ? "panImg" : "aadhaarImg";
      setFormData((prev) => {
        const newImages = [...(prev[imageField] || [])];
        if (index !== null) {
          newImages[index] = e.target.result;
        } else {
          newImages.push(e.target.result);
        }
        return { ...prev, [imageField]: newImages };
      });
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleEdit = (section) => {
    setEditMode((prev) => ({ ...prev, [section]: true }));
  };

  const handleCancel = (section) => {
    setEditMode((prev) => ({ ...prev, [section]: false }));
    if (seller) {
      setFormData({
        name: seller.name || "",
        email: seller.email || "",
        phone: seller.phone || "",
        storeName: seller.storeName || "",
        storeAddress: seller.storeAddress || "",
        city: seller.city || "",
        district: seller.district || "",
        state: seller.state || "",
        pincode: seller.pincode || "",
        latitude: seller.latitude || "",
        longitude: seller.longitude || "",
        panCard_No: seller.panCard_No || "",
        aadhaarCard_No: seller.aadhaarCard_No || "",
        panImg: seller.panCard_Image?.split(",") || [],
        aadhaarImg: seller.aadhaarCard_Image?.split(",") || [],
        kycStatus: seller.kycStatus || "pending",
        storeStatus: seller.storeStatus || "closed",
      });
    }
  };

  const handleSave = async (section) => {
    let result;

    if (section === "general") {
      const updateData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        storeName: formData.storeName,
        storeStatus: formData.storeStatus,
      };
      result = await updateSellerGeneral(updateData);
    } else if (section === "location") {
      const updateData = {
        storeAddress: formData.storeAddress,
        postoffice: formData.postoffice,
        district: formData.district,
        state: formData.state,
        pincode: formData.pincode,
        latitude: formData.latitude,
        longitude: formData.longitude,
      };
      result = await updateSellerLocation(updateData);
    } else if (section === "kyc") {
      const formDataObj = new FormData();

      formDataObj.append("panCard_No", formData.panCard_No);
      formDataObj.append("aadhaarCard_No", formData.aadhaarCard_No);

      if (formData.panImg && formData.panImg.length > 0) {
        formData.panImg.forEach((img) => {
          if (img && img.startsWith("data:")) {
            formDataObj.append("panImg", dataURLtoFile(img, "pan.jpg"));
          }
        });
      }

      if (formData.aadhaarImg && formData.aadhaarImg.length > 0) {
        formData.aadhaarImg.forEach((img) => {
          if (img && img.startsWith("data:")) {
            formDataObj.append("aadhaarImg", dataURLtoFile(img, "aadhaar.jpg"));
          }
        });
      }

      result = await updateSellerKycDocs(formDataObj);
    }

    if (result?.success) {
      setEditMode((prev) => ({ ...prev, [section]: false }));
    }
  };

  const dataURLtoFile = (dataurl, filename) => {
    const arr = dataurl.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const getStatusBadge = (status, type = "store") => {
    const baseClasses =
      "px-3 py-1 rounded-full text-sm font-medium inline-flex items-center gap-1";

    if (type === "store") {
      return status === "open" ? (
        <span className={`${baseClasses} bg-green-100 text-green-800`}>
          Open
        </span>
      ) : (
        <span className={`${baseClasses} bg-red-100 text-red-800`}>Closed</span>
      );
    } else if (type === "kyc") {
      const normalizedStatus = status || "pending";

      const statusConfig = {
        verified: { bg: "bg-green-100 text-green-800", icon: CheckCircle },
        pending: { bg: "bg-yellow-100 text-yellow-800", icon: Clock },
        rejected: { bg: "bg-red-100 text-red-800", icon: XCircle },
      };

      const config = statusConfig[normalizedStatus] || statusConfig.pending;
      const IconComponent = config.icon;

      return (
        <span className={`${baseClasses} ${config.bg}`}>
          <IconComponent className="w-3 h-3" />
          {normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)}
        </span>
      );
    }
  };

  const ImageUploadCard = ({ title, images = [], onUpload, maxImages = 2 }) => (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">{title}</label>
      <div className="grid grid-cols-2 gap-3">
        {[...Array(maxImages)].map((_, idx) => (
          <div key={idx} className="relative">
            {images[idx] ? (
              <div className="relative group">
                <img
                  src={images[idx]}
                  alt={`${title} ${idx + 1}`}
                  className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {editMode.kyc && (
                  <label className="absolute top-2 right-2 bg-blue-600 text-white p-1 rounded-full cursor-pointer hover:bg-blue-700">
                    <Camera className="w-3 h-3" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => onUpload(e.target.files, idx)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            ) : (
              <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-500 hover:border-gray-400 transition-colors">
                {editMode.kyc ? (
                  <label className="cursor-pointer text-center">
                    <Upload className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-xs">
                      {idx === 0 ? "Front" : "Back"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => onUpload(e.target.files, idx)}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="text-center">
                    <Upload className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-xs">No image</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const tabs = [
    { id: "general", label: "General", icon: User },
    { id: "location", label: "Location", icon: MapPin },
    { id: "kyc", label: "KYC", icon: FileText },
  ];

  if (!seller) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className=" mx-auto px-4">
        <div className="bg-white rounded-sm  border border-gray-300 p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            {/* Left section */}
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <Store className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {seller.storeName}
                </h1>
                <p className="text-gray-600 text-sm sm:text-base">
                  {seller.name}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {getStatusBadge(seller.storeStatus, "store")}
                  {getStatusBadge(seller.kyc?.status, "kyc")}
                </div>
              </div>
            </div>

            {/* Right side section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center sm:space-x-4 gap-3">
              <div className="text-xs sm:text-sm text-gray-500">
                Since: {new Date(seller.createdAt).toLocaleDateString("en-IN")}
              </div>

              {/* Open/Close Toggle Button */}
              <button
                onClick={() =>
                  updateSellerStatus(
                    seller.storeStatus === "open" ? "closed" : "open"
                  )
                }
                className={`w-full sm:w-auto px-5 py-2.5 rounded-lg text-sm font-semibold shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                  seller.storeStatus === "open"
                    ? "bg-red-600 text-white hover:bg-red-700 focus:ring-red-400"
                    : "bg-green-600 text-white hover:bg-green-700 focus:ring-green-400"
                }`}
              >
                {seller.storeStatus === "open" ? "Close Store" : "Open Store"}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-sm border-gray-300 border">
          <div className="border-b border-gray-200">
            <nav className="flex px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-4 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                      activeTab === tab.id
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {/* General Info Tab */}
            {activeTab === "general" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    General Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { field: "name", label: "Name", icon: User },
                    { field: "email", label: "Email", icon: Mail },
                    { field: "phone", label: "Phone", icon: Phone },
                    { field: "storeName", label: "Store Name", icon: Store },
                  ].map(({ field, label, icon: Icon }) => (
                    <div key={field}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Icon className="w-4 h-4 inline mr-2" />
                        {label}
                      </label>
                      <p className="text-gray-900 py-2">
                        {seller[field] || "Not provided"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "location" && (
              <Location
                editMode={editMode}
                setEditMode={setEditMode}
                formData={formData}
                seller={seller}
                handleInputChange={handleInputChange}
                handleEdit={handleEdit}
                handleSave={handleSave}
                handleCancel={handleCancel}
                btnLoading={btnLoading}
              />
            )}

            {/* KYC Tab */}
            {activeTab === "kyc" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    KYC Details
                  </h2>
                  {!editMode.kyc ? (
                    <button
                      onClick={() => handleEdit("kyc")}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleSave("kyc")}
                        disabled={btnLoading}
                        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        <span>{btnLoading ? "Saving..." : "Save"}</span>
                      </button>
                      <button
                        onClick={() => handleCancel("kyc")}
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-8">
                  {/* Document Numbers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <CreditCard className="w-4 h-4 inline mr-2" />
                        PAN Card Number
                      </label>
                      {editMode.kyc ? (
                        <input
                          type="text"
                          value={formData.panCard_No}
                          onChange={(e) =>
                            handleInputChange(
                              "panCard_No",
                              e.target.value.toUpperCase()
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                          placeholder="ABCDE1234F"
                          maxLength={10}
                        />
                      ) : (
                        <p className="text-gray-900 py-2 font-mono">
                          {seller.panCard_No || "Not provided"}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <CreditCard className="w-4 h-4 inline mr-2" />
                        Aadhaar Number
                      </label>
                      {editMode.kyc ? (
                        <input
                          type="text"
                          value={formData.aadhaarCard_No}
                          onChange={(e) =>
                            handleInputChange(
                              "aadhaarCard_No",
                              e.target.value.replace(/\D/g, "")
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                          placeholder="123456789012"
                          maxLength={12}
                        />
                      ) : (
                        <p className="text-gray-900 py-2 font-mono">
                          {seller.aadhaarCard_No
                            ? `XXXX XXXX ${seller.aadhaarCard_No.slice(-4)}`
                            : "Not provided"}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Document Images */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <ImageUploadCard
                      title="PAN Card Images"
                      images={formData.panImg}
                      onUpload={(files, idx) =>
                        handleImageUpload("pan", files, idx)
                      }
                    />

                    <ImageUploadCard
                      title="Aadhaar Card Images"
                      images={formData.aadhaarImg}
                      onUpload={(files, idx) =>
                        handleImageUpload("aadhaar", files, idx)
                      }
                    />
                  </div>

                  {/* KYC Status */}
                  <div className="p-6 bg-gray-50 rounded-xl">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">
                      Verification Status
                    </h3>
                    <div className="flex items-center justify-between">
                      {getStatusBadge(seller.kyc?.status, "kyc")}
                      <div className="text-sm text-gray-600">
                        {seller.kyc?.status === "verified" &&
                          "Documents verified successfully"}
                        {seller.kyc?.status === "pending" &&
                          "Under review (2-3 business days)"}
                        {seller.kyc?.status === "rejected" &&
                          "Please update with correct documents"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerProfile;
