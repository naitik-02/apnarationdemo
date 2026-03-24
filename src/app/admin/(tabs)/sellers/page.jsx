"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Store,
  Phone,
  Calendar,
  Shield,
  X,
  Check,
  MapPin,
  User,
  Mail,
  Clock,
  CreditCard,
  FileText,
  ExternalLink,
  UploadIcon,
  CheckCircle,
  XCircle,
  DatabaseIcon,
} from "lucide-react";
import { useSeller } from "@/context/seller";
import { useRouter } from "next/navigation";
import Loading from "@/components/loading";
import Link from "next/link";

const SellersTable = () => {
  const {
    allSellers,
    fetchAllSellers,
    updateSellerKycStatus,
    deleteSeller,
    btnLoading,
    setEditSellerData,
    loading,
    updateSellerRating,
  } = useSeller();

  const Router = useRouter();

  const [searchTerm, setSearchTerm] = useState("");
  const [kycFilter, setKycFilter] = useState("");
  const [storeStatusFilter, setStoreStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sellersPerPage] = useState(10);
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [sellerRating, setSellerRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);

  useEffect(() => {
    fetchAllSellers();
  }, []);

  useEffect(() => {
    fetchAllSellers({
      search: searchTerm,
      page: currentPage,
      limit: sellersPerPage,
    });
  }, [searchTerm, currentPage]);

  const filteredSellers = allSellers.filter((seller) => {
    const matchesKyc = !kycFilter || seller.kycStatus === kycFilter;
    const matchesStoreStatus =
      !storeStatusFilter || seller.storeStatus === storeStatusFilter;
    return matchesKyc && matchesStoreStatus;
  });

  const totalPages = Math.ceil(filteredSellers.length / sellersPerPage);
  const startIndex = (currentPage - 1) * sellersPerPage;
  const currentSellers = filteredSellers.slice(
    startIndex,
    startIndex + sellersPerPage,
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this seller?")) {
      const result = await deleteSeller(id);
      if (result.success) {
        fetchAllSellers({
          search: searchTerm,
          page: currentPage,
          limit: sellersPerPage,
        });
      }
    }
  };

 const handleView = (seller) => {
  setSelectedSeller(seller);
  setSellerRating(0); 
  setHoveredStar(0); 
  setShowModal(true);
};

  const closeModal = () => {
    setSelectedSeller(null);
    setShowModal(false);
  };

  const handleKycStatusChange = async (sellerId, newStatus) => {
    const result = await updateSellerKycStatus(sellerId, newStatus);
    if (result.success) {
      fetchAllSellers({
        search: searchTerm,
        page: currentPage,
        limit: sellersPerPage,
      });
    }
  };

  const getKycStatusColor = (status) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getKycStatusIcon = (status) => {
    switch (status) {
      case "verified":
        return <Check className="w-3 h-3" />;
      case "rejected":
        return <X className="w-3 h-3" />;
      case "pending":
        return <Clock className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  const getStoreStatusColor = (status) => {
    switch (status) {
      case "open":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

const handleSubmitRating = async () => {
  const result = await updateSellerRating(selectedSeller.id, sellerRating);

  if (result.success) {
    alert("Rating submitted successfully ✅");

    setSelectedSeller((prev) => ({
      ...prev,
      rating: result.data.data.rating,
      totalReviews: result.data.data.totalReviews,
    }));

    fetchAllSellers({
      search: searchTerm,
      page: currentPage,
      limit: sellersPerPage,
    });

    setSellerRating(0);
  } else {
    alert(result.error || "Failed to submit rating");
  }
};

  const handleClearRating = () => {
    setSellerRating(0);
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto px-4 py-6">
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg mb-6">
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Sellers Management
            </h1>
            <p className="text-gray-600">
              Manage sellers, their stores, and KYC verification
            </p>
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by name, store, phone, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <select
                value={kycFilter}
                onChange={(e) => setKycFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All KYC Status</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>

              <select
                value={storeStatusFilter}
                onChange={(e) => setStoreStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Store Status</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>

              <div className="text-sm text-gray-600">
                Total: {filteredSellers.length} sellers
              </div>
            </div>
          </div>
        </div>

        {/* Main Sellers Table */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Store className="w-5 h-5" />
              All Sellers
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Seller Info
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Store Details
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    KYC Status
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Store Status
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created Date
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentSellers.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No sellers found
                    </td>
                  </tr>
                ) : (
                  currentSellers.map((seller) => (
                    <tr key={seller.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {seller.name}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center">
                              <Phone className="w-3 h-3 mr-1" />
                              {seller.phone}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center">
                              <Mail className="w-3 h-3 mr-1" />
                              {seller.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm font-medium text-gray-900">
                          {seller.storeName}
                        </div>
                        <div className="text-sm text-gray-500 flex items-start">
                          <MapPin className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                          <div>
                            <div>{seller.storeAddress}</div>
                            {seller.city && (
                              <div>
                                {seller.city}, {seller.district}
                              </div>
                            )}
                            {seller.state && (
                              <div>
                                {seller.state} - {seller.pincode}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="space-y-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getKycStatusColor(
                              seller.kycStatus,
                            )}`}
                          >
                            {getKycStatusIcon(seller.kycStatus)}
                            {seller.kycStatus || "pending"}
                          </span>
                          {seller.kycStatus === "pending" && (
                            <div className="flex gap-1">
                              <button
                                onClick={() =>
                                  handleKycStatusChange(seller.id, "verified")
                                }
                                disabled={btnLoading}
                                className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                                title="Approve KYC"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() =>
                                  handleKycStatusChange(seller.id, "rejected")
                                }
                                disabled={btnLoading}
                                className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                                title="Reject KYC"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getStoreStatusColor(
                            seller.storeStatus,
                          )}`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              seller.storeStatus === "open"
                                ? "bg-green-600"
                                : "bg-red-600"
                            }`}
                          />
                          {seller.storeStatus}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center text-sm text-gray-900">
                          <Calendar className="w-4 h-4 text-gray-400 mr-1" />
                          {formatDate(seller.createdAt)}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/seller-dash/${seller.id}`}
                            className="text-green-600 hover:text-green-900 p-1 rounded inline-flex"
                            title="View Dash"
                          >
                            <DatabaseIcon className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => handleView(seller)}
                            className="text-green-600 hover:text-green-900 p-1 rounded"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {seller.kycStatus === "verified" && (
                            <button
                              onClick={() =>
                                handleKycStatusChange(seller.id, "pending")
                              }
                              disabled={btnLoading}
                              className="text-red-600 hover:text-red-900 p-1 rounded disabled:opacity-50"
                              title="Remove Seller"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                          {seller.kycStatus  === "rejected" && (
                            <button
                              onClick={() =>
                                handleKycStatusChange(seller.id, "verified")
                              }
                              disabled={btnLoading}
                              className="text-green-600 hover:text-green-900 p-1 rounded disabled:opacity-50"
                              title="Verify Seller"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(seller.id)}
                            disabled={btnLoading}
                            className="text-red-600 hover:text-red-900 p-1 rounded disabled:opacity-50"
                            title="Delete Seller"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {startIndex + 1} to{" "}
                  {Math.min(
                    startIndex + sellersPerPage,
                    filteredSellers.length,
                  )}{" "}
                  of {filteredSellers.length} results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 border rounded-md text-sm ${
                          currentPage === page
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}

                  <button
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {showModal && selectedSeller && (
          <div className="fixed inset-0 bg-gray-300 bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Store className="w-5 h-5" />
                  Seller Details - {selectedSeller.name}
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Personal Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="font-medium">
                          {selectedSeller.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-medium">
                          {selectedSeller.email}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phone:</span>
                        <span className="font-medium">
                          {selectedSeller.phone}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Joined:</span>
                        <span className="font-medium">
                          {formatDate(selectedSeller.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Store Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Store className="w-4 h-4" />
                      Store Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Store Name:</span>
                        <span className="font-medium">
                          {selectedSeller.storeName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${getStoreStatusColor(
                            selectedSeller.storeStatus,
                          )}`}
                        >
                          {selectedSeller.storeStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Address Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Store Address:</span>
                        <span className="font-medium text-right">
                          {selectedSeller.storeAddress}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">State:</span>
                        <span className="font-medium">
                          {selectedSeller.state || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">District:</span>
                        <span className="font-medium">
                          {selectedSeller.district || "N/A"}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Postoffice:</span>
                        <span className="font-medium">
                          {selectedSeller.postoffice || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Pincode:</span>
                        <span className="font-medium">
                          {selectedSeller.pincode || "N/A"}
                        </span>
                      </div>
                      {selectedSeller.location?.coordinates && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Coordinates:</span>
                          <span className="font-medium text-xs">
                            {selectedSeller.latitude},{" "}
                            {selectedSeller.longitude}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* KYC Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    KYC Information
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">KYC Status:</span>
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getKycStatusColor(
                            selectedSeller.kyc?.status,
                          )}`}
                        >
                          {getKycStatusIcon(selectedSeller.kycStatus)}
                          {selectedSeller.kycStatus || "pending"}
                        </span>
                        {selectedSeller.kycStatus === "pending" && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                handleKycStatusChange(
                                  selectedSeller.id,
                                  "verified",
                                );
                                setSelectedSeller({
                                  ...selectedSeller,
                                  kyc: {
                                    ...selectedSeller.kycStatus,
                                    status: "verified",
                                  },
                                });
                              }}
                              disabled={btnLoading}
                              className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                handleKycStatusChange(
                                  selectedSeller.id,
                                  "rejected",
                                );
                                setSelectedSeller({
                                  ...selectedSeller,
                                  kyc: {
                                    ...selectedSeller.kycStatus,
                                    status: "rejected",
                                  },
                                });
                              }}
                              disabled={btnLoading}
                              className="text-xs bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">PAN Card Details</span>
                        </div>
                        <div className="pl-6 space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">PAN Number:</span>
                            <span className="font-medium">
                              {selectedSeller.panCard_No || "Not provided"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">PAN Images:</span>
                            <div className="flex gap-1">
                              {selectedSeller.panCard_Image
                                ?.split(",")
                                .map((image, index) => (
                                  <a
                                    key={index}
                                    href={image}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 p-1"
                                    title="View PAN Image"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                )) || (
                                <span className="text-gray-500 text-xs">
                                  Not uploaded
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Aadhaar Card Details */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-green-600" />
                          <span className="font-medium">
                            Aadhaar Card Details
                          </span>
                        </div>
                        <div className="pl-6 space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Aadhaar Number:
                            </span>
                            <span className="font-medium">
                              {selectedSeller.aadhaarCard_No || "Not provided"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">
                              Aadhaar Images:
                            </span>
                            <div className="flex gap-1">
                              {selectedSeller.aadhaarCard_Image
                                ?.split(",")
                                .map((image, index) => (
                                  <a
                                    key={index}
                                    href={image}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 p-1"
                                    title="View Aadhaar Image"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                )) || (
                                <span className="text-gray-500 text-xs">
                                  Not uploaded
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Rating Section */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Seller Rating
                  </h4>

                  {/* Current Rating Display */}
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-gray-600 text-sm">
                      Current Rating:
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`text-xl ${
                            star <= Math.round(selectedSeller.rating || 0)
                              ? "text-yellow-400"
                              : "text-gray-300"
                          }`}
                        >
                          ★
                        </span>
                      ))}
                      <span className="text-sm text-gray-500 ml-1">
                        ({selectedSeller.rating?.toFixed(1) || "0.0"}) •{" "}
                        {selectedSeller.totalReviews || 0} reviews
                      </span>
                    </div>
                  </div>

                  {/* Give Rating */}
                  <div className="flex items-center gap-3">
                    <span className="text-gray-600 text-sm">Give Rating:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setSellerRating(star)}
                          onMouseEnter={() => setHoveredStar(star)}
                          onMouseLeave={() => setHoveredStar(0)}
                          className="text-2xl transition-colors duration-150 focus:outline-none"
                        >
                          <span
                            className={
                              star <= (hoveredStar || sellerRating)
                                ? "text-yellow-400"
                                : "text-gray-300"
                            }
                          >
                            ★
                          </span>
                        </button>
                      ))}
                    </div>
                    {sellerRating > 0 && (
                      <span className="text-sm font-medium text-gray-700">
                        {sellerRating}/5
                      </span>
                    )}
                  </div>

                  {sellerRating > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        onClick={handleSubmitRating}
                        disabled={btnLoading}
                        className="text-sm bg-blue-600 text-white px-4 py-1.5 rounded hover:bg-blue-700 disabled:opacity-50"
                      >
                        Submit Rating
                      </button>
                      <button
                        onClick={handleClearRating}
                        className="text-sm text-gray-500 hover:text-gray-700 px-2 py-1.5"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellersTable;
