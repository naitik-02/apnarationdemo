"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  Package,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  X,
  FileText,
} from "lucide-react";

const AdminProductRequests = () => {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/Admin/product-request?page=${page}&limit=10&search=${search}`,
        { credentials: "include" }
      );
      const data = await res.json();
      setRequests(data.requests || []);
      setPagination(data.pagination || {});
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [page, search]);

  const approveRequest = async (id) => {
    if (!confirm("Approve this product request?")) return;
    try {
      const res = await fetch(`/api/Admin/product-request/approve/${id}`, {
        method: "PUT",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok) {
        alert("Request approved");
        fetchRequests();
        if (selectedRequest?.id === id) {
          setSelectedRequest((prev) => ({ ...prev, status: "approved" }));
        }
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleView = (req) => {
    setSelectedRequest(req);
    setActiveImage(0);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedRequest(null);
    setShowModal(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved": return "bg-green-100 text-green-800";
      case "pending":  return "bg-yellow-100 text-yellow-800";
      case "rejected": return "bg-red-100 text-red-800";
      default:         return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved": return <CheckCircle className="w-3 h-3" />;
      case "pending":  return <Clock className="w-3 h-3" />;
      case "rejected": return <XCircle className="w-3 h-3" />;
      default:         return <Clock className="w-3 h-3" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto px-4 py-6">

        {/* ── Header Card ─────────────────────────────────────────── */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg mb-6">
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Product Requests
            </h1>
            <p className="text-gray-600">
              Review and approve seller product requests
            </p>
          </div>

          {/* Filter Bar */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search requests..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="text-sm text-gray-600">
                Total: {pagination.total || 0} requests
              </div>
            </div>
          </div>
        </div>

        {/* ── Table Card ──────────────────────────────────────────── */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">

          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5" />
              All Requests
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Seller</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      Loading requests...
                    </td>
                  </tr>
                ) : requests.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No requests found
                    </td>
                  </tr>
                ) : (
                  requests.map((req) => (
                    <tr key={req.id} className="hover:bg-gray-50 transition-colors">

                      {/* Image */}
                      <td className="px-4 py-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full overflow-hidden flex items-center justify-center">
                          {req.images?.[0] ? (
                            <img src={req.images[0]} alt={req.title} className="w-full h-full object-cover" />
                          ) : (
                            <Package className="w-5 h-5 text-blue-600" />
                          )}
                        </div>
                      </td>

                      {/* Title */}
                      <td className="px-3 py-3">
                        <div className="text-sm font-medium text-gray-900">{req.title}</div>
                      </td>

                      {/* Seller */}
                      <td className="px-3 py-3">
                        <div className="text-sm text-gray-700">{req.seller?.name || "N/A"}</div>
                      </td>

                      {/* Description truncated */}
                      <td className="px-3 py-3 max-w-xs">
                        <div
                          className="text-sm text-gray-500 truncate"
                          dangerouslySetInnerHTML={{
                            __html: req.description?.replace(/<[^>]*>/g, " ").slice(0, 80) + "...",
                          }}
                        />
                      </td>

                      {/* Status */}
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(req.status)}`}>
                          {getStatusIcon(req.status)}
                          {req.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleView(req)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {req.status === "pending" && (
                            <button
                              onClick={() => approveRequest(req.id)}
                              className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Page {pagination.page || 1} of {pagination.totalPages || 1}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1 || loading}
                    className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>

                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pg;
                    if (pagination.totalPages <= 5) pg = i + 1;
                    else if (page <= 3) pg = i + 1;
                    else if (page >= pagination.totalPages - 2) pg = pagination.totalPages - 4 + i;
                    else pg = page - 2 + i;
                    return (
                      <button
                        key={pg}
                        onClick={() => setPage(pg)}
                        className={`px-3 py-1 border rounded-md text-sm ${
                          page === pg ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {pg}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    disabled={page === pagination.totalPages || loading}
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

        {/* ── Detail Modal ─────────────────────────────────────────── */}
        {showModal && selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto relative">

              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Request Details
                </h3>
                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 p-1 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">

                {/* Title + Status row */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Product Title</p>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedRequest.title}</h2>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-3 py-1.5 text-sm font-semibold rounded-full whitespace-nowrap ${getStatusColor(selectedRequest.status)}`}>
                    {getStatusIcon(selectedRequest.status)}
                    {selectedRequest.status}
                  </span>
                </div>

                {/* Seller Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Seller</p>
                  <p className="text-sm font-medium text-gray-900">{selectedRequest.seller?.name || "N/A"}</p>
                </div>

                {/* Images */}
                {selectedRequest.images?.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">
                      Images ({selectedRequest.images.length})
                    </p>

                    {/* Main image */}
                    <div className="w-full h-72 bg-gray-100 rounded-lg overflow-hidden mb-3 border border-gray-200">
                      <img
                        src={selectedRequest.images[activeImage]}
                        alt="product"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Thumbnails */}
                    {selectedRequest.images.length > 1 && (
                      <div className="flex gap-2 flex-wrap">
                        {selectedRequest.images.map((img, i) => (
                          <button
                            key={i}
                            onClick={() => setActiveImage(i)}
                            className={`w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${
                              activeImage === i ? "border-blue-600" : "border-gray-200 hover:border-gray-400"
                            }`}
                          >
                            <img src={img} alt={`thumb-${i}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Description — rendered from Quill HTML */}
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Description</p>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div
                      className="prose prose-sm max-w-none text-gray-700
                        [&_h1]:text-xl [&_h1]:font-bold [&_h1]:mb-2
                        [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mb-2
                        [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mb-1
                        [&_p]:mb-2 [&_p]:leading-relaxed
                        [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-2
                        [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-2
                        [&_li]:mb-1
                        [&_strong]:font-semibold
                        [&_em]:italic
                        [&_a]:text-blue-600 [&_a]:underline
                        [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-gray-600"
                      dangerouslySetInnerHTML={{ __html: selectedRequest.description || "<p>No description provided.</p>" }}
                    />
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-between gap-3">
                {selectedRequest.status === "pending" && (
                  <button
                    onClick={() => approveRequest(selectedRequest.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve Request
                  </button>
                )}
                <button
                  onClick={closeModal}
                  className="ml-auto px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-sm"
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

export default AdminProductRequests;