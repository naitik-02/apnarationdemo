"use client";
import React, { useEffect } from "react";
import {
  CheckCircle,
  Package,
  CreditCard,
  MapPin,
  Truck,
  Clock,
  ArrowLeft,
  Store,
} from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/cart";
import { useOrder } from "@/context/order";
import Loading from "@/components/loading";

const OrderSuccess = () => {
  const { currentOrder } = useOrder();
  const { getCart } = useCart();

  useEffect(() => {
    getCart();
  }, []);

  // Normalise: currentOrder could be a single order object OR
  // the new { orders: [...] } shape from multi-seller flow
  const orders = currentOrder
    ? Array.isArray(currentOrder?.orders)
      ? currentOrder.orders.map((o) => ({ ...o, id: o.orderId || o.id }))
      : [currentOrder]               // single order object (legacy)
    : [];

  const formatDate = (dateString) => {
    if (!dateString) return "Just now";
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount || 0);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "placed":      return "bg-blue-50 text-blue-700 border-blue-200";
      case "processing":  return "bg-amber-50 text-amber-700 border-amber-200";
      case "shipped":     return "bg-purple-50 text-purple-700 border-purple-200";
      case "delivered":   return "bg-green-50 text-green-700 border-green-200";
      default:            return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending": return "bg-amber-50 text-amber-700 border-amber-200";
      case "paid":    return "bg-green-50 text-green-700 border-green-200";
      case "failed":  return "bg-red-50 text-red-700 border-red-200";
      default:        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getEstimatedDelivery = (createdAt) => {
    if (!createdAt) return "Processing...";
    const d = new Date(createdAt);
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Grand totals across all orders
  const grandTotal = orders.reduce((sum, o) => sum + (o.finalAmount || o.totalAmount || 0), 0);
  const grandItems = orders.reduce((sum, o) => sum + (o.totalItems || 0), 0);

  if (!currentOrder) return <Loading />;

  // Use first order for payment / address info (same across all)
  const firstOrder = orders[0];

  return (
    <div className="min-h-screen bg-gray-50 py-4 px-4 sm:py-8">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">

        {/* Back */}
        <Link
          href="/"
          className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          <span className="text-sm font-medium">Back to Shopping</span>
        </Link>

        {/* ── Success Header ─────────────────────────────────────────── */}
        <div className="bg-white shadow-lg rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-8 sm:px-8 sm:py-10 text-center text-white">
            <div className="flex justify-center mb-4">
              <div className="bg-white/20 rounded-full p-3">
                <CheckCircle className="w-12 h-12 sm:w-14 sm:h-14" />
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              {orders.length > 1 ? "Orders Confirmed!" : "Order Confirmed!"}
            </h1>
            <p className="text-green-100 text-sm sm:text-base opacity-90 mb-4">
              {orders.length > 1
                ? `${orders.length} separate orders have been placed successfully.`
                : "Thank you for your purchase. Your order has been successfully placed."}
            </p>

            {/* Order ID pills */}
            <div className="flex flex-wrap justify-center gap-2">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="inline-flex items-center bg-white/20 rounded-full px-4 py-2"
                >
                  <span className="text-sm font-mono font-medium">
                    #{order.id?.slice(-8).toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="px-6 py-6 sm:px-8 border-b border-gray-100">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{grandItems}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Total Items</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(grandTotal)}
                </div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Grand Total</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-gray-900 uppercase">
                  {firstOrder?.paymentMethod === "COD" ? "COD" : firstOrder?.paymentMethod}
                </div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Payment</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-blue-600">{orders.length}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">
                  {orders.length > 1 ? "Orders" : "Order"}
                </div>
              </div>
            </div>
          </div>

          {/* Status row */}
          <div className="px-6 py-4 sm:px-8 bg-gray-50">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(firstOrder?.orderStatus)}`}>
                  Order {firstOrder?.orderStatus?.charAt(0).toUpperCase() + firstOrder?.orderStatus?.slice(1)}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPaymentStatusColor(firstOrder?.paymentStatus)}`}>
                  Payment {firstOrder?.paymentStatus?.charAt(0).toUpperCase() + firstOrder?.paymentStatus?.slice(1)}
                </span>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Order placed on</div>
                <div className="text-sm font-semibold text-gray-900">
                  {formatDate(firstOrder?.createdAt)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Per-seller order cards ─────────────────────────────────── */}
        {orders.map((order, idx) => (
          <div key={order.id} className="bg-white shadow-lg rounded-2xl overflow-hidden">
            <div className="px-6 py-4 sm:px-8 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
                <Package className="w-5 h-5" />
                {orders.length > 1 ? (
                  <span className="flex items-center gap-1.5">
                    <Store size={15} className="text-orange-500" />
                    {order.seller?.storeName || `Order ${idx + 1}`}
                  </span>
                ) : (
                  "Order Details"
                )}
              </h2>
              <span className="text-xs font-mono text-gray-400">
                #{order.id?.slice(-8).toUpperCase()}
              </span>
            </div>

            <div className="px-6 py-6 sm:px-8">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Items ({order.totalItems || 0})</span>
                    <span className="text-gray-900 font-medium">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery charge</span>
                    <span className={order.deliveryCharge === 0 ? "text-green-600 font-medium" : "text-gray-900"}>
                      {order.deliveryCharge === 0 ? "FREE" : formatCurrency(order.deliveryCharge)}
                    </span>
                  </div>
                  <div className="border-t border-gray-300 pt-3 mt-3 flex justify-between items-center">
                    <span className="text-base font-bold text-gray-900">Order Total</span>
                    <span className="text-xl font-bold text-green-600">
                      {formatCurrency(order.finalAmount || order.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Grand total row — only shown for multi-seller */}
        {orders.length > 1 && (
          <div className="bg-white shadow-lg rounded-2xl px-6 py-5 sm:px-8 flex justify-between items-center">
            <span className="text-lg font-bold text-gray-900">Grand Total (All Orders)</span>
            <span className="text-2xl font-bold text-green-600">
              {formatCurrency(grandTotal)}
            </span>
          </div>
        )}

        {/* ── Delivery & Payment ─────────────────────────────────────── */}
        <div className="bg-white shadow-lg rounded-2xl overflow-hidden">
          <div className="px-6 py-4 sm:px-8 border-b border-gray-100">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Delivery &amp; Payment
            </h2>
          </div>

          <div className="px-6 py-6 sm:px-8">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Delivery */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                  <Truck className="w-4 h-4 mr-2" />
                  Delivery Information
                </h3>
                <div className="space-y-2 text-sm text-blue-800">
                  <div>
                    <strong>Estimated Delivery:</strong>{" "}
                    {getEstimatedDelivery(firstOrder?.createdAt)}
                  </div>
                  <div><strong>Delivery Time:</strong> 9:00 AM – 9:00 PM</div>
                </div>

                {firstOrder?.address && typeof firstOrder.address === "object" && (
                  <div className="mt-4 pt-3 border-t border-blue-200">
                    <div className="text-xs text-blue-600 font-medium mb-1">DELIVERY ADDRESS</div>
                    {firstOrder.address.name && (
                      <div className="text-sm text-blue-800 font-medium">{firstOrder.address.name}</div>
                    )}
                    {firstOrder.address.phone && (
                      <div className="text-sm text-blue-700">{firstOrder.address.phone}</div>
                    )}
                    {(firstOrder.address.flat || firstOrder.address.floor) && (
                      <div className="text-sm text-blue-700">
                        {firstOrder.address.flat} {firstOrder.address.floor}
                      </div>
                    )}
                    {firstOrder.address.addressLine && (
                      <div className="text-sm text-blue-700">{firstOrder.address.addressLine}</div>
                    )}
                    {firstOrder.address.landmark && (
                      <div className="text-xs text-blue-600">Near {firstOrder.address.landmark}</div>
                    )}
                  </div>
                )}
              </div>

              {/* Payment */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <h3 className="font-semibold text-green-900 mb-3 flex items-center">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Payment Information
                </h3>
                <div className="space-y-2 text-sm text-green-800">
                  <div>
                    <strong>Method:</strong>{" "}
                    {firstOrder?.paymentMethod === "COD"
                      ? "Cash on Delivery"
                      : firstOrder?.paymentMethod}
                  </div>
                  <div>
                    <strong>Status:</strong>{" "}
                    <span className={`px-2 py-0.5 rounded text-xs border ${getPaymentStatusColor(firstOrder?.paymentStatus)}`}>
                      {firstOrder?.paymentStatus?.charAt(0).toUpperCase() +
                        firstOrder?.paymentStatus?.slice(1)}
                    </span>
                  </div>
                  <div>
                    <strong>Total Amount:</strong> {formatCurrency(grandTotal)}
                  </div>
                  {firstOrder?.paymentMethod === "COD" && (
                    <div className="text-xs text-green-700 mt-2 p-2 bg-green-100 rounded">
                      💡 Please keep exact change ready for delivery
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Actions ───────────────────────────────────────────────── */}
        <div className="bg-white shadow-lg rounded-2xl px-6 py-6 sm:px-8">
          <Link href="/" className="block">
            <button className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl">
              Continue Shopping
            </button>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default OrderSuccess;