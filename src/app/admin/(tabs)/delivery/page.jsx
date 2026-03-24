"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Bike,
  Phone,
  Calendar,
  Shield,
  X,
  Check,
  MapPin,
  User,
  Clock,
  CreditCard,
  FileText,
  ExternalLink,
  CheckCircle,
  XCircle,
} from "lucide-react";
import Loading from "@/components/loading";

export default function DeliveryPartnersPage() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [partnersPerPage] = useState(10);

  const [selectedPartner, setSelectedPartner] = useState(null);
  const [showModal, setShowModal] = useState(false);

  async function loadPartners() {
    setLoading(true);

    const params = new URLSearchParams({
      search: searchTerm,
      status: statusFilter,
      page: currentPage,
      limit: partnersPerPage,
    });

    const res = await fetch(`/api/Admin/delivery/all?${params.toString()}`, {
      method: "GET",
      credentials: "include",
    });

    const data = await res.json();

    if (res.ok) {
      setPartners(data.partners || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadPartners();
  }, [searchTerm, statusFilter, currentPage]);

  const filteredPartners = partners.filter((partner) => {
    const matchesVehicle =
      !vehicleFilter || partner.vehicleType === vehicleFilter;
    return matchesVehicle;
  });

  const totalPages = Math.ceil(filteredPartners.length / partnersPerPage);
  const startIndex = (currentPage - 1) * partnersPerPage;
  const currentPartners = filteredPartners.slice(
    startIndex,
    startIndex + partnersPerPage
  );

  async function updateStatus(partnerId, newStatus) {
    setBtnLoading(true);
    const res = await fetch(`/api/Admin/delivery/verify/${partnerId}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    const data = await res.json();

    if (res.ok) {
      alert(`Status updated to ${newStatus}`);
      loadPartners();
      if (selectedPartner && selectedPartner.id === partnerId) {
        setSelectedPartner({ ...selectedPartner, status: newStatus });
      }
    } else {
      alert(data.message || "Failed to update status");
    }
    setBtnLoading(false);
  }

  const handleDelete = async (id) => {
    if (
      window.confirm("Are you sure you want to delete this delivery partner?")
    ) {
      setBtnLoading(true);
      await loadPartners();
      setBtnLoading(false);
    }
  };

  const handleView = (partner) => {
    setSelectedPartner(partner);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedPartner(null);
    setShowModal(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "under_review":
        return "bg-blue-100 text-blue-800";
      case "blocked":
        return "bg-gray-100 text-gray-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <Check className="w-3 h-3" />;
      case "rejected":
      case "blocked":
        return <X className="w-3 h-3" />;
      case "pending":
      case "under_review":
        return <Clock className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  const getVehicleIcon = (vehicleType) => {
    return <Bike className="w-4 h-4" />;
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
              Delivery Partners Management
            </h1>
            <p className="text-gray-600">
              Manage delivery partners, their verification, and status
            </p>
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by name or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="blocked">Blocked</option>
              </select>

              <select
                value={vehicleFilter}
                onChange={(e) => setVehicleFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Vehicle Types</option>
                <option value="motorcycle">Motorcycle</option>
                <option value="bicycle">Bicycle</option>
                <option value="electric_scooter">Electric Scooter</option>
                <option value="none">None</option>
              </select>

              <div className="text-sm text-gray-600">
                Total: {filteredPartners.length} partners
              </div>
            </div>
          </div>
        </div>

        {/* Main Partners Table */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Bike className="w-5 h-5" />
              All Delivery Partners
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Partner Info
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location & Vehicle
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Work Type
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
                {currentPartners.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No delivery partners found
                    </td>
                  </tr>
                ) : (
                  currentPartners.map((partner) => (
                    <tr key={partner.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {partner.name}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center">
                              <Phone className="w-3 h-3 mr-1" />
                              {partner.phone}
                            </div>
                            {partner.gender && (
                              <div className="text-sm text-gray-500 capitalize">
                                {partner.gender}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm">
                          <div className="flex items-center text-gray-900 font-medium">
                            <MapPin className="w-3 h-3 mr-1" />
                            {partner.state}
                          </div>
                          {partner.vehicleType && (
                            <div className="flex items-center text-gray-500 mt-1">
                              {getVehicleIcon(partner.vehicleType)}
                              <span className="ml-1 capitalize">
                                {partner.vehicleType.replace("_", " ")}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="space-y-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                              partner.status
                            )}`}
                          >
                            {getStatusIcon(partner.status)}
                            {partner.status.replace("_", " ")}
                          </span>
                          {(partner.status === "pending" || partner.status === "under_review") && (
                            <div className="flex gap-1">
                              <button
                                onClick={() =>
                                  updateStatus(partner.id, "approved")
                                }
                                disabled={btnLoading}
                                className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                                title="Approve"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() =>
                                  updateStatus(partner.id, "rejected")
                                }
                                disabled={btnLoading}
                                className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                                title="Reject"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="text-sm text-gray-900 capitalize">
                          {partner.workType?.replace("_", " ") || "N/A"}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center text-sm text-gray-900">
                          <Calendar className="w-4 h-4 text-gray-400 mr-1" />
                          {formatDate(partner.createdAt)}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleView(partner)}
                            className="text-green-600 hover:text-green-900 p-1 rounded"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {partner.status === "approved" && (
                            <button
                              onClick={() =>
                                updateStatus(partner.id, "pending")
                              }
                              disabled={btnLoading}
                              className="text-red-600 hover:text-red-900 p-1 rounded disabled:opacity-50"
                              title="Revoke Approval"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}

                          {partner.status === "rejected" && (
                            <button
                              onClick={() =>
                                updateStatus(partner.id, "approved")
                              }
                              disabled={btnLoading}
                              className="text-green-600 hover:text-green-900 p-1 rounded disabled:opacity-50"
                              title="Approve Partner"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(partner.id)}
                            disabled={btnLoading}
                            className="text-red-600 hover:text-red-900 p-1 rounded disabled:opacity-50"
                            title="Delete Partner"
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
                    startIndex + partnersPerPage,
                    filteredPartners.length
                  )}{" "}
                  of {filteredPartners.length} results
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
                    )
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

        {/* Partner Details Modal */}
        {showModal && selectedPartner && (
          <div className="fixed inset-0 bg-gray-300 bg-opacity-100 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Bike className="w-5 h-5" />
                  Partner Details - {selectedPartner.name}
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
                {/* Personal Information */}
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
                          {selectedPartner.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phone:</span>
                        <span className="font-medium">
                          {selectedPartner.phone}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Gender:</span>
                        <span className="font-medium capitalize">
                          {selectedPartner.gender || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Father's Name:</span>
                        <span className="font-medium">
                          {selectedPartner.fatherName || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Joined:</span>
                        <span className="font-medium">
                          {formatDate(selectedPartner.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Work Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Bike className="w-4 h-4" />
                      Work Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">State:</span>
                        <span className="font-medium">
                          {selectedPartner.state}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">District:</span>
                        <span className="font-medium">
                          {selectedPartner.district}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Postoffice:</span>
                        <span className="font-medium">
                          {selectedPartner.postoffice}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Pincode:</span>
                        <span className="font-medium">
                          {selectedPartner.pincode}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Work Type:</span>
                        <span className="font-medium capitalize">
                          {selectedPartner.workType?.replace("_", " ") || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Vehicle Type:</span>
                        <span className="font-medium capitalize">
                          {selectedPartner.vehicleType?.replace("_", " ") ||
                            "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                            selectedPartner.status
                          )}`}
                        >
                          {selectedPartner.status.replace("_", " ")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Registration:</span>
                        <span className="font-medium">
                          {selectedPartner.registrationComplete
                            ? "Complete"
                            : "Incomplete"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Verification Status */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Verification Status
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="flex items-center gap-2">
                      {selectedPartner.phoneVerified ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                      <span className="text-sm capitalize">Phone</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedPartner.aadharVerified2 ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                      <span className="text-sm capitalize">Aadhaar</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedPartner.panVerified ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                      <span className="text-sm capitalize">PAN</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedPartner.bankVerified ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                      <span className="text-sm capitalize">Bank</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedPartner.vehicleVerified ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                      <span className="text-sm capitalize">Vehicle</span>
                    </div>
                  </div>
                </div>

                {/* Document Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Document Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Aadhaar Details */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">Aadhaar Details</span>
                      </div>
                      <div className="pl-6 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Number:</span>
                          <span className="font-medium">
                            {selectedPartner.aadharNumber ? 
                              `XXXX XXXX ${selectedPartner.aadharNumber.slice(-4)}` : 
                              "Not provided"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* PAN Details */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-green-600" />
                        <span className="font-medium">PAN Details</span>
                      </div>
                      <div className="pl-6 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Number:</span>
                          <span className="font-medium">
                            {selectedPartner.panNumber || "Not provided"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Name:</span>
                          <span className="font-medium">
                            {selectedPartner.panName || "N/A"}
                          </span>
                        </div>
                        {selectedPartner.panPhoto && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Photo:</span>
                            <a
                              href={selectedPartner.panPhoto}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vehicle Details */}
                {(selectedPartner.vehicleNumber || selectedPartner.evVehicleType) && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Bike className="w-4 h-4" />
                      Vehicle Details
                    </h4>
                    <div className="space-y-3 text-sm">
                      {/* Motorcycle Details */}
                      {selectedPartner.vehicleType === "motorcycle" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Vehicle Number:
                            </span>
                            <span className="font-medium">
                              {selectedPartner.vehicleNumber || "N/A"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Ownership:</span>
                            <span className="font-medium capitalize">
                              {selectedPartner.mcOwnership || "N/A"}
                            </span>
                          </div>
                          {selectedPartner.rcPhoto && (
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">RC Photo:</span>
                              <a
                                href={selectedPartner.rcPhoto}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </div>
                          )}
                          {selectedPartner.drivingLicense && (
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">
                                Driving License:
                              </span>
                              <a
                                href={selectedPartner.drivingLicense}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Electric Scooter Details */}
                      {selectedPartner.vehicleType === "electric_scooter" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Vehicle Type:</span>
                            <span className="font-medium capitalize">
                              {selectedPartner.evVehicleType?.replace("-", " ") || "N/A"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Ownership:</span>
                            <span className="font-medium capitalize">
                              {selectedPartner.evOwnership || "N/A"}
                            </span>
                          </div>
                          {selectedPartner.numberPlate && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">
                                Number Plate:
                              </span>
                              <span className="font-medium">
                                {selectedPartner.numberPlate}
                              </span>
                            </div>
                          )}
                          {selectedPartner.purchaseProof && (
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">
                                Purchase Proof:
                              </span>
                              <a
                                href={selectedPartner.purchaseProof}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedPartner.status === "pending" && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Update Status
                    </h4>
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          updateStatus(selectedPartner.id, "under_review");
                          setSelectedPartner({
                            ...selectedPartner,
                            status: "under_review",
                          });
                        }}
                        disabled={btnLoading}
                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        Mark Under Review
                      </button>
                      <button
                        onClick={() => {
                          updateStatus(selectedPartner.id, "approved");
                          setSelectedPartner({
                            ...selectedPartner,
                            status: "approved",
                          });
                        }}
                        disabled={btnLoading}
                        className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
                      >
                        Approve Partner
                      </button>
                      <button
                        onClick={() => {
                          updateStatus(selectedPartner.id, "rejected");
                          setSelectedPartner({
                            ...selectedPartner,
                            status: "rejected",
                          });
                        }}
                        disabled={btnLoading}
                        className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject Partner
                      </button>
                    </div>
                  </div>
                )}
              </div>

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
}