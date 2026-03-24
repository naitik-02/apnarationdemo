"use client";
import React, { useState, useEffect } from "react";
import {
  Edit,
  Save,
  X,
  User,
  Bike,
  FileText,
  Phone,
  CheckCircle,
  Clock,
  XCircle,
  MapPin,
  Briefcase,
  Calendar,
  CreditCard,
  Eye,
  ExternalLink,
  ImageIcon,
} from "lucide-react";
import { useDelivery } from "@/context/deliveryContext";
import Loading from "@/components/loading";

const DeliveryPartnerProfile = () => {
  const { partner, updateProfile, btnLoading } = useDelivery();
  const [activeTab, setActiveTab] = useState("general");
  const [editMode, setEditMode] = useState({
    vehicle: false,
  });
  const [formData, setFormData] = useState({});

  console.log("hiiiiii", partner);

  useEffect(() => {
    if (partner) {
      setFormData({
        vehicleType: partner.vehicleType || "none",
        evVehicleType: partner.evVehicleType || "",
        evOwnership: partner.evOwnership || "",
        purchaseProof: partner.purchaseProof || "",
        numberPlate: partner.numberPlate || "",
        vehicleNumber: partner.vehicleNumber || "",
        rcPhoto: partner.rcPhoto || "",
        mcOwnership: partner.mcOwnership || "",
        drivingLicense: partner.drivingLicense || "",
      });
    }
  }, [partner]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleEdit = (section) => {
    setEditMode((prev) => ({ ...prev, [section]: true }));
  };

  const handleCancel = (section) => {
    setEditMode((prev) => ({ ...prev, [section]: false }));
    if (partner) {
      setFormData({
        vehicleType: partner.vehicleType || "none",
        evVehicleType: partner.evVehicleType || "",
        evOwnership: partner.evOwnership || "",
        purchaseProof: partner.purchaseProof || "",
        numberPlate: partner.numberPlate || "",
        vehicleNumber: partner.vehicleNumber || "",
        rcPhoto: partner.rcPhoto || "",
        mcOwnership: partner.mcOwnership || "",
        drivingLicense: partner.drivingLicense || "",
      });
    }
  };

  const handleSave = async (section) => {
    if (section === "vehicle") {
      const updateData = {
        vehicleType: formData.vehicleType,
        // EV fields
        evVehicleType: formData.evVehicleType,
        evOwnership: formData.evOwnership,
        purchaseProof: formData.purchaseProof,
        numberPlate: formData.numberPlate,
        // Motorcycle fields
        vehicleNumber: formData.vehicleNumber,
        rcPhoto: formData.rcPhoto,
        mcOwnership: formData.mcOwnership,
        drivingLicense: formData.drivingLicense,
      };

      const result = await updateProfile(updateData);
      if (result?.success) {
        setEditMode((prev) => ({ ...prev, [section]: false }));
      }
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses =
      "px-3 py-1 rounded-full text-sm font-medium inline-flex items-center gap-1";

    const statusConfig = {
      approved: { bg: "bg-green-100 text-green-800", icon: CheckCircle },
      under_review: { bg: "bg-yellow-100 text-yellow-800", icon: Clock },
      pending: { bg: "bg-gray-100 text-gray-800", icon: Clock },
      rejected: { bg: "bg-red-100 text-red-800", icon: XCircle },
      blocked: { bg: "bg-red-100 text-red-800", icon: XCircle },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const IconComponent = config.icon;

    return (
      <span className={`${baseClasses} ${config.bg}`}>
        <IconComponent className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1).replace("_", " ")}
      </span>
    );
  };

  const getVerificationBadge = (isVerified) => {
    return isVerified ? (
      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full inline-flex items-center gap-1">
        <CheckCircle className="w-3 h-3" />
        Verified
      </span>
    ) : (
      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full inline-flex items-center gap-1">
        <Clock className="w-3 h-3" />
        Pending
      </span>
    );
  };

  const ImagePreview = ({ src, alt, label }) => {
    if (!src) {
      return (
        <div className="w-full h-48 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
          <div className="text-center">
            <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No {label} uploaded</p>
          </div>
        </div>
      );
    }

    return (
      <div className="relative group">
        <img
          src={src}
          alt={alt}
          className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
        />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all rounded-lg flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-5 h-5 text-gray-700" />
            </a>
            <button
              onClick={() => window.open(src, "_blank")}
              className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
            >
              <Eye className="w-5 h-5 text-gray-700" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const tabs = [
    { id: "general", label: "General", icon: User },
    { id: "vehicle", label: "Vehicle", icon: Bike },
    { id: "documents", label: "Documents", icon: FileText },
  ];

  if (!partner) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                <Bike className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {partner.name}
                </h1>
                <p className="text-gray-600 text-sm sm:text-base">
                  {partner.phone}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {getStatusBadge(partner.status)}
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {partner.vehicleType ? partner.vehicleType.replace("_", " ") : "No Vehicle"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-2">
              <div className="text-xs sm:text-sm text-gray-500">
                Since: {new Date(partner.createdAt).toLocaleDateString("en-IN")}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">
                Registration:{" "}
                {partner.registrationComplete ? (
                  <span className="text-green-600 font-medium">Complete</span>
                ) : (
                  <span className="text-yellow-600 font-medium">
                    Step {partner.registrationStep}/10
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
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
            {/* General Tab - Read Only */}
            {activeTab === "general" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    General Information
                  </h2>
                  <span className="text-sm text-gray-500 italic">
                    Read only - Contact support to update
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4 inline mr-2" />
                      Full Name
                    </label>
                    <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg">
                      {partner.name}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-2" />
                      Phone Number
                    </label>
                    <div className="flex items-center gap-2">
                      <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg flex-1">
                        {partner.phone}
                      </p>
                      {getVerificationBadge(partner.phoneVerified)}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      State
                    </label>
                    <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg">
                      {partner.state || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      District
                    </label>
                    <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg">
                      {partner.district || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Postoffice
                    </label>
                    <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg">
                      {partner.postoffice || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Pincode
                    </label>
                    <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg">
                      {partner.pincode || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Briefcase className="w-4 h-4 inline mr-2" />
                      Work Type
                    </label>
                    <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg">
                      {partner.workType
                        ? partner.workType.replace("_", " ").toUpperCase()
                        : "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">Note:</span> General
                    information is locked for security reasons. If you need to
                    update these details, please contact our support team.
                  </p>
                </div>
              </div>
            )}

            {/* Vehicle Tab - Editable */}
            {activeTab === "vehicle" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Vehicle Information
                  </h2>
                  {!editMode.vehicle ? (
                    <button
                      onClick={() => handleEdit("vehicle")}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleSave("vehicle")}
                        disabled={btnLoading}
                        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        <span>{btnLoading ? "Saving..." : "Save"}</span>
                      </button>
                      <button
                        onClick={() => handleCancel("vehicle")}
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Bike className="w-4 h-4 inline mr-2" />
                      Vehicle Type
                    </label>
                    {editMode.vehicle ? (
                      <select
                        value={formData.vehicleType}
                        onChange={(e) =>
                          handleInputChange("vehicleType", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="none">No Vehicle</option>
                        <option value="motorcycle">Motorcycle</option>
                        <option value="bicycle">Bicycle</option>
                        <option value="electric_scooter">
                          Electric Scooter
                        </option>
                      </select>
                    ) : (
                      <div className="flex items-center gap-2">
                        <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg flex-1">
                          {partner.vehicleType ? partner.vehicleType.replace("_", " ") : "Not provided"}
                        </p>
                        {getVerificationBadge(partner.vehicleVerified)}
                      </div>
                    )}
                  </div>

                  {/* Motorcycle Details */}
                  {formData.vehicleType === "motorcycle" && (
                    <div className="p-6 bg-gray-50 rounded-lg space-y-6 border border-gray-200">
                      <h3 className="font-semibold text-gray-900 text-lg">
                        Motorcycle Details
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Vehicle Number
                          </label>
                          {editMode.vehicle ? (
                            <input
                              type="text"
                              value={formData.vehicleNumber || ""}
                              onChange={(e) =>
                                handleInputChange("vehicleNumber", e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="MH01AB1234"
                            />
                          ) : (
                            <p className="text-gray-900 py-2 px-3 bg-white rounded-lg">
                              {partner.vehicleNumber || "Not provided"}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ownership
                          </label>
                          {editMode.vehicle ? (
                            <select
                              value={formData.mcOwnership || ""}
                              onChange={(e) =>
                                handleInputChange("mcOwnership", e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="">Select</option>
                              <option value="owned">Owned</option>
                              <option value="rented">Rented</option>
                            </select>
                          ) : (
                            <p className="text-gray-900 py-2 px-3 bg-white rounded-lg">
                              {partner.mcOwnership || "Not provided"}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Motorcycle Documents */}
                      <div className="space-y-4">
                        <h4 className="font-medium text-gray-900">Documents</h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              RC Photo
                            </label>
                            <ImagePreview
                              src={partner.rcPhoto}
                              alt="RC Photo"
                              label="RC Photo"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Driving License
                            </label>
                            <ImagePreview
                              src={partner.drivingLicense}
                              alt="Driving License"
                              label="Driving License"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Electric Scooter Details */}
                  {formData.vehicleType === "electric_scooter" && (
                    <div className="p-6 bg-gray-50 rounded-lg space-y-6 border border-gray-200">
                      <h3 className="font-semibold text-gray-900 text-lg">
                        Electric Scooter Details
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Vehicle Type
                          </label>
                          {editMode.vehicle ? (
                            <select
                              value={formData.evVehicleType || ""}
                              onChange={(e) =>
                                handleInputChange("evVehicleType", e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="">Select</option>
                              <option value="with-number-plate">
                                With Number Plate
                              </option>
                              <option value="without-number-plate">
                                Without Number Plate
                              </option>
                            </select>
                          ) : (
                            <p className="text-gray-900 py-2 px-3 bg-white rounded-lg">
                              {partner.evVehicleType?.replace("-", " ") || "Not provided"}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ownership
                          </label>
                          {editMode.vehicle ? (
                            <select
                              value={formData.evOwnership || ""}
                              onChange={(e) =>
                                handleInputChange("evOwnership", e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="">Select</option>
                              <option value="owned">Owned</option>
                              <option value="rented">Rented</option>
                            </select>
                          ) : (
                            <p className="text-gray-900 py-2 px-3 bg-white rounded-lg">
                              {partner.evOwnership || "Not provided"}
                            </p>
                          )}
                        </div>

                        {formData.evVehicleType === "with-number-plate" && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Number Plate
                            </label>
                            {editMode.vehicle ? (
                              <input
                                type="text"
                                value={formData.numberPlate || ""}
                                onChange={(e) =>
                                  handleInputChange("numberPlate", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="MH01AB1234"
                              />
                            ) : (
                              <p className="text-gray-900 py-2 px-3 bg-white rounded-lg">
                                {partner.numberPlate || "Not provided"}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* EV Documents */}
                      <div className="space-y-4">
                        <h4 className="font-medium text-gray-900">Documents</h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Purchase Proof
                            </label>
                            <ImagePreview
                              src={partner.purchaseProof}
                              alt="Purchase Proof"
                              label="Purchase Proof"
                            />
                          </div>

                          {formData.evVehicleType === "with-number-plate" && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-3">
                                Number Plate Photo
                              </label>
                              <ImagePreview
                                src={partner.numberPlate}
                                alt="Number Plate"
                                label="Number Plate Photo"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Documents Tab - Read Only */}
            {activeTab === "documents" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Document Verification
                  </h2>
                  <span className="text-sm text-gray-500 italic">
                    View only - Contact support to update
                  </span>
                </div>

                <div className="space-y-8">
                  {/* Aadhaar */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <CreditCard className="w-4 h-4 inline mr-2" />
                      Aadhaar Number
                    </label>
                    <div className="flex items-center gap-2">
                      <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg font-mono flex-1">
                        {partner.aadharNumber
                          ? `XXXX XXXX ${partner.aadharNumber.slice(-4)}`
                          : "Not provided"}
                      </p>
                      {getVerificationBadge(partner.aadharVerified2)}
                    </div>
                  </div>

                  {/* PAN Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <CreditCard className="w-4 h-4 inline mr-2" />
                        PAN Number
                      </label>
                      <div className="flex items-center gap-2">
                        <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg font-mono flex-1">
                          {partner.panNumber || "Not provided"}
                        </p>
                        {getVerificationBadge(partner.panVerified)}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <User className="w-4 h-4 inline mr-2" />
                        PAN Name
                      </label>
                      <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg">
                        {partner.panName || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Date of Birth
                      </label>
                      <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg">
                        {partner.panDob
                          ? new Date(partner.panDob).toLocaleDateString("en-IN")
                          : "Not provided"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <User className="w-4 h-4 inline mr-2" />
                        Gender
                      </label>
                      <p className="text-gray-900 py-2 px-3 bg-gray-50 rounded-lg capitalize">
                        {partner.gender || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {/* PAN Photo */}
                  {partner.panPhoto && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        PAN Card Photo
                      </label>
                      <div className="max-w-md">
                        <ImagePreview
                          src={partner.panPhoto}
                          alt="PAN Card"
                          label="PAN Card"
                        />
                        <a
                          href={partner.panPhoto}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Open in new tab
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Verification Status */}
                  <div className="p-6 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">
                      Overall Verification Status
                    </h3>
                    <div className="space-y-2">
                      {getStatusBadge(partner.status)}
                      <p className="text-sm text-gray-600 mt-2">
                        {partner.status === "approved" &&
                          "All documents verified and approved"}
                        {partner.status === "under_review" &&
                          "Your documents are currently under review"}
                        {partner.status === "pending" &&
                          "Please complete your profile to start verification"}
                        {partner.status === "rejected" &&
                          "Some documents need to be updated. Please contact support."}
                      </p>
                      <p className="text-xs text-gray-500 mt-3">
                        To update document information, please contact our
                        support team.
                      </p>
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

export default DeliveryPartnerProfile;