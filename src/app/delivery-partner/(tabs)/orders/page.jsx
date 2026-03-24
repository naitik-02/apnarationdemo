"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Package,
  Phone,
  Calendar,
  MapPin,
  User,
  Mail,
  Clock,
  CreditCard,
  CheckCircle,
  XCircle,
  Truck,
  X,
  Check,
  Loader2,
  Shield,
} from "lucide-react";
import { useDelivery } from "@/context/deliveryContext";
import Loading from "@/components/loading";

const OrdersTable = () => {
  const { fetchDeliveryOrders, updateDeliveryOrderStatus, btnLoading } =
    useDelivery();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [otpLoading, setOtpLoading] = useState({});
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [selectedOrderForOtp, setSelectedOrderForOtp] = useState(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpError, setOtpError] = useState("");
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await fetchDeliveryOrders({
        status: orderStatusFilter,
        page: currentPage,
      });

      if (result.success) {
        setOrders(result.orders);
        if (result.pagination) {
          setPagination(result.pagination);
        }
      }
      setLoading(false);
    };

    fetchData();
  }, [orderStatusFilter, currentPage]);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      !searchTerm ||
      order.userId?.phone?.includes(searchTerm) ||
      order._id.includes(searchTerm);

    const matchesPayment =
      !paymentStatusFilter || order.paymentStatus === paymentStatusFilter;

    return matchesSearch && matchesPayment;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleVerifyOtp = async (orderId) => {
    if (!otpInput || otpInput.length !== 6) {
      setOtpError("Please enter a valid 6-digit OTP");
      return;
    }

    setOtpLoading((prev) => ({ ...prev, [selectedOrderForOtp._id]: true }));
    try {
      const response = await fetch(
        `/api/Delivery/orders/verify-otp/${orderId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ otp: otpInput }),
        },
      );

      const data = await response.json();
      if (response.ok) {
        alert("OTP verified successfully! Order marked as delivered.");
        setShowOtpModal(false);
        setOtpInput("");
        setOtpError("");
        const result = await fetchDeliveryOrders({
          status: orderStatusFilter,
          page: currentPage,
        });
        if (result.success) {
          setOrders(result.orders);
        }
      } else {
        setOtpError(data.message || "Invalid OTP");
      }
    } catch (error) {
      console.error("Verify OTP error:", error);
      setOtpError("Failed to verify OTP");
    } finally {
      setOtpLoading((prev) => ({ ...prev, [selectedOrderForOtp._id]: false }));
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    const result = await updateDeliveryOrderStatus(orderId, newStatus);

    if (result.success) {
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus: newStatus,
                updatedAt: new Date().toISOString(),
              }
            : order,
        ),
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => ({
          ...prev,
          orderStatus: newStatus,
          updatedAt: new Date().toISOString(),
        }));
      }
    }
  };

  const closeModal = () => {
    setSelectedOrder(null);
    setShowModal(false);
  };

  const closeOtpModal = () => {
    setShowOtpModal(false);
    setSelectedOrderForOtp(null);
    setOtpInput("");
    setOtpError("");
  };

  const getOrderStatusColor = (status) => {
    const colors = {
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      pending: "bg-yellow-100 text-yellow-800",
      out_for_delivery: "bg-blue-100 text-blue-800",
      accepted: "bg-purple-100 text-purple-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getOrderStatusIcon = (status) => {
    const icons = {
      delivered: <CheckCircle className="w-3 h-3" />,
      out_for_delivery: <Truck className="w-3 h-3" />,
      accepted: <CheckCircle className="w-3 h-3" />,
      cancelled: <XCircle className="w-3 h-3" />,
      pending: <Clock className="w-3 h-3" />,
    };
    return icons[status] || <Clock className="w-3 h-3" />;
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      paid: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      failed: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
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
              Orders Management
            </h1>
            <p className="text-gray-600">
              Manage customer orders, payments, and delivery status
            </p>
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by order ID or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <select
                value={orderStatusFilter}
                onChange={(e) => {
                  setOrderStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Order Status</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="out_for_delivery">Out For Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Payment Status</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>

              <div className="text-sm text-gray-600">
                Total: {pagination.total || 0} orders
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5" />
              All Orders
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Order Info
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Seller
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Order Status
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Payment
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">
                    total Price
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">
                    Final Price
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">
                    Delivery Charge
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    OTP Status
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Created Date
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No orders found
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order, index) => (
                    <tr key={order._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Package className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              #{index + 1}
                            </div>
                            <div className="text-sm text-gray-500">
                              {order.totalItems} items
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm font-medium text-gray-900">
                          {order.sellerId?.name || "N/A"}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="space-y-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getOrderStatusColor(
                              order.orderStatus,
                            )}`}
                          >
                            {getOrderStatusIcon(order.orderStatus)}
                            {order.orderStatus}
                          </span>
                          {order.orderStatus === "pending" && (
                            <div className="flex gap-1">
                              <button
                                onClick={() =>
                                  handleOrderStatusChange(
                                    order._id,
                                    "delivered",
                                  )
                                }
                                disabled={btnLoading}
                                className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                              >
                                {btnLoading ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  "Deliver"
                                )}
                              </button>
                              <button
                                onClick={() =>
                                  handleOrderStatusChange(
                                    order._id,
                                    "cancelled",
                                  )
                                }
                                disabled={btnLoading}
                                className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm font-medium text-gray-900">
                          {order.paymentMethod}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(
                            order.paymentStatus,
                          )}`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm font-bold text-gray-900">
                          ₹{order.totalAmount}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm font-bold text-gray-900">
                          ₹{order.finalAmount}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-sm font-bold text-gray-900">
                          ₹{order.deliveryCharge}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {order.orderStatus !== "out_for_delivery" ? (
                          <span className="text-xs text-gray-500">N/A</span>
                        ) : order.otpVerified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded">
                            <Check className="w-3 h-3" />
                            Verified
                          </span>
                        ) : (
                          <div className="space-y-2">
                            {selectedOrderForOtp?._id === order._id ? (
                              <div className="bg-white border border-gray-300 rounded-lg p-2 shadow-sm">
                                <input
                                  type="text"
                                  maxLength={6}
                                  placeholder="Enter 6-digit OTP"
                                  value={otpInput}
                                  onChange={(e) => {
                                    setOtpInput(
                                      e.target.value.replace(/\D/g, ""),
                                    );
                                    setOtpError("");
                                  }}
                                  className="w-full text-xs px-2 py-1 border border-gray-300 rounded mb-1 focus:ring-1 focus:ring-green-500"
                                />

                                {otpError && (
                                  <div className="text-xs text-red-600 mb-1">
                                    {otpError}
                                  </div>
                                )}

                                <div className="flex gap-1">
                                  <button
                                    onClick={() => handleVerifyOtp(order._id)}
                                    disabled={otpLoading[order._id]}
                                    className="flex-1 flex items-center justify-center gap-1 text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                                  >
                                    {otpLoading[order._id] ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Check className="w-3 h-3" />
                                    )}
                                    Verify
                                  </button>

                                  <button
                                    onClick={closeOtpModal}
                                    className="flex items-center justify-center text-xs bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedOrderForOtp(order);
                                  setOtpInput("");
                                  setOtpError("");
                                }}
                                className="flex items-center gap-1 text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 w-full justify-center"
                              >
                                <Shield className="w-3 h-3" />
                                Verify OTP
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex items-center text-sm text-gray-900">
                          <Calendar className="w-4 h-4 text-gray-400 mr-1" />
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowModal(true);
                          }}
                          className="text-green-600 hover:text-green-900 p-1 rounded"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Page {currentPage} of {pagination.totalPages} (
                  {pagination.total} total)
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(pagination.totalPages, prev + 1),
                      )
                    }
                    disabled={currentPage === pagination.totalPages}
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

        {showModal && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Order Details - #{selectedOrder._id.slice(-8)}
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
                {/* Order Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      Order Status
                    </h4>
                    <div className="space-y-2">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-full ${getOrderStatusColor(
                          selectedOrder.orderStatus,
                        )}`}
                      >
                        {getOrderStatusIcon(selectedOrder.orderStatus)}
                        {selectedOrder.orderStatus}
                      </span>
                      {selectedOrder.orderStatus === "pending" && (
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => {
                              handleOrderStatusChange(
                                selectedOrder._id,
                                "delivered",
                              );
                            }}
                            disabled={btnLoading}
                            className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50 flex items-center gap-1"
                          >
                            {btnLoading ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : null}
                            Mark as Delivered
                          </button>
                          <button
                            onClick={() => {
                              handleOrderStatusChange(
                                selectedOrder._id,
                                "cancelled",
                              );
                            }}
                            disabled={btnLoading}
                            className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                          >
                            Cancel Order
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Payment Info
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Method:</span>
                        <span className="font-medium">
                          {selectedOrder.paymentMethod}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${getPaymentStatusColor(
                            selectedOrder.paymentStatus,
                          )}`}
                        >
                          {selectedOrder.paymentStatus}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Amount:</span>
                        <span className="font-bold text-lg">
                          ₹{selectedOrder.totalAmount}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Timeline
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Created:</span>
                        <span className="font-medium">
                          {formatDate(selectedOrder.createdAt)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Updated:</span>
                        <span className="font-medium">
                          {formatDate(selectedOrder.updatedAt)}
                        </span>
                      </div>
                      {selectedOrder.deliveredAt && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Delivered:</span>
                          <span className="font-medium">
                            {formatDate(selectedOrder.deliveredAt)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Customer Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Customer Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">phone:</span>
                        <span className="font-medium">
                          {selectedOrder.userId?.phone || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Delivery Address
                    </h4>

                    {selectedOrder.address ? (
                      <div className="space-y-1 text-sm text-gray-700">
                        <div>
                          <span className="font-medium">Name:</span>{" "}
                          {selectedOrder.address.name}
                        </div>
                        <div>
                          <span className="font-medium">Phone:</span>{" "}
                          {selectedOrder.address.phone}
                        </div>
                        <div>
                          <span className="font-medium">Floor:</span>{" "}
                          {selectedOrder.address.floor}
                        </div>
                        <div>
                          <span className="font-medium">Flat:</span>{" "}
                          {selectedOrder.address.flat}
                        </div>
                        <div>
                          <span className="font-medium">Address Line:</span>{" "}
                          {selectedOrder.address.addressLine}
                        </div>
                        <div>
                          <span className="font-medium">Landmark:</span>{" "}
                          {selectedOrder.address.landmark}
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500">
                        Address information not available
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Order Items ({selectedOrder.totalItems} items)
                  </h4>

                  <div className="space-y-3">
                    {selectedOrder.items?.map((item, index) => (
                      <div
                        key={index}
                        className="bg-white rounded-lg p-3 border border-gray-200 flex gap-3"
                      >
                        <div className="w-16 h-16 flex-shrink-0">
                          <img
                            src={
                              typeof item.productId === "object"
                                ? item.productId?.images[0] ||
                                  "/placeholder.png"
                                : "/placeholder.png"
                            }
                            alt={item.productId?.title || "Product"}
                            className="w-full h-full object-cover rounded-md border"
                          />
                        </div>

                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium text-gray-900">
                                {item.productId?.title ||
                                  `Product ${item.productId}`}
                              </div>
                              <div className="text-sm text-gray-600">
                                Product ID: #
                                {typeof item.productId === "string"
                                  ? item.productId.slice(-6)
                                  : item.productId?._id?.slice(-6)}
                              </div>
                              <div className="text-sm text-gray-600">
                                {item.unit} × {item.quantity} units
                              </div>
                            </div>

                            <div className="text-right">
                              <div className="font-bold text-gray-900">
                                ₹{item.finalPrice * item.quantity}
                              </div>
                              {item.price !== item.finalPrice && (
                                <div className="text-sm text-gray-500 line-through">
                                  ₹{item.price * item.quantity}
                                </div>
                              )}
                              <div className="text-sm text-gray-600">
                                ₹{item.finalPrice} per unit
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    <div className="border-t border-gray-200 pt-3 mt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-900">
                          Order Total:
                        </span>
                        <span className="text-xl font-bold text-gray-900">
                          ₹{selectedOrder.totalAmount}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-between gap-3">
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

export default OrdersTable;
