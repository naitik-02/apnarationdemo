"use client";
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { onEvent, offEvent } from "@/lib/socket";

const LiveOrders = () => {
  const [liveOrders, setLiveOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [acceptingOrderId, setAcceptingOrderId] = useState(null);

  const fetchLiveOrders = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/Delivery/orders/live-orders", {
        withCredentials: true,
      });
      if (data?.orders) {
        setLiveOrders(data.orders);
        setTotal(data.total);
      }
    } catch (error) {
      console.log(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveOrders();

    const handleNewDeliveryRequest = (data) => {
      console.log("🔔 New delivery request received:", data);
      fetchLiveOrders();
    };

    onEvent("delivery", "new-order", handleNewDeliveryRequest);

    return () => {
      offEvent("delivery", "new-order", handleNewDeliveryRequest);
    };
  }, [fetchLiveOrders]);

  const handleAcceptOrder = async (orderId) => {
    try {
      setAcceptingOrderId(orderId);
      await axios.put(
        `/api/Delivery/orders/accept-order/${orderId}`,
        { action: "accept" },
        { withCredentials: true }
      );
      setLiveOrders((prev) => prev.filter((order) => order.id !== orderId));
      setTotal((prev) => prev - 1);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to accept order");
    } finally {
      setAcceptingOrderId(null);
    }
  };

  if (loading && liveOrders.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <h2 className="text-base font-semibold text-gray-900">Live Orders</h2>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 bg-green-100 text-green-700 font-semibold rounded-full text-xs">
            {total}
          </span>
          {loading && (
            <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
          )}
        </div>
      </div>

      {/* Scrollable Orders List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {liveOrders.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg
                  className="w-6 h-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900 mb-1">
                No Live Orders
              </p>
              <p className="text-xs text-gray-500">Waiting for new orders...</p>
            </div>
          </div>
        ) : (
          liveOrders.map((order) => (
            <div
              key={order.id}
              className="w-full bg-white rounded-lg border border-gray-200 hover:border-green-300 hover:shadow-sm transition-all duration-200"
            >
              <div className="p-3">
                <div className="flex items-center justify-between gap-3">
                  {/* Left: Order Info */}
                  <div className="flex-1 min-w-0">
                    {/* Shop name */}
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">🏪</span>
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {order?.sellerId?.shopName || "Shop"}
                      </h3>
                    </div>

                    {/* Seller phone */}
                    {order?.sellerId?.phone && (
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-xs">📞</span>
                        <p className="text-xs text-gray-500">
                          {order.sellerId.phone}
                        </p>
                      </div>
                    )}

                    {/* Address */}
                    <div className="flex items-start gap-1.5 mb-1.5">
                      <p className="text-xs text-gray-600 line-clamp-1">
                        {order?.address?.landmark || "No landmark"}
                        {order?.address?.city && `, ${order.address.city}`}
                      </p>
                    </div>

                    {/* Price + items + distance */}
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="text-sm font-bold text-gray-900">
                        ₹{order?.totalAmount?.toFixed(2) || "0.00"}
                      </span>

                      {order?.items?.length > 0 && (
                        <span className="text-gray-500">
                          • {order.items.length}{" "}
                          {order.items.length === 1 ? "item" : "items"}
                        </span>
                      )}

                      {order?.deliveryDistance && (
                        <span className="text-gray-500">
                          • 📏 {order.deliveryDistance.toFixed(2)} km
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleAcceptOrder(order.id)}
                    disabled={acceptingOrderId === order.id}
                    className="flex-shrink-0 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white text-sm font-medium rounded-lg transition-colors duration-200 flex items-center gap-1.5"
                  >
                    {acceptingOrderId === order.id ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-xs">Accepting...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-xs">✓</span>
                        <span className="text-xs">Accept</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LiveOrders;
