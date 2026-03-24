"use client";

import { useEffect } from "react";
import { Package, DollarSign, ShoppingCart, Calendar, RefreshCw } from "lucide-react";
import { useOrder } from "@/context/order";
import Loading from "@/components/loading";

const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
  prefix = "",
  suffix = "",
  growth = null,
}) => {
  return (
    <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div
          className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${color} group-hover:scale-110 transition-transform duration-300`}
        >
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        {growth !== null && (
          <div
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              growth >= 0
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {growth >= 0 ? "+" : ""}
            {growth}
          </div>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-gray-500 text-xs sm:text-sm font-medium">{title}</p>
        <p className="text-xl sm:text-2xl font-bold text-gray-900 break-words">
          {prefix}
          {typeof value === "number" && value > 999
            ? value.toLocaleString()
            : value}
          {suffix}
        </p>
      </div>
    </div>
  );
};

const SellerDashboard = () => {
  const { sellerStats, loading, error, fetchSellerStats, setSellerStats } =
    useOrder();

  useEffect(() => {
    fetchSellerStats();
  }, []);

  const stats = [
    {
      title: "Total Orders",
      value: sellerStats?.totalOrders || 0,
      icon: ShoppingCart,
      color: "bg-gradient-to-br from-blue-500 to-blue-600",
    },
    {
      title: "Products Sold",
      value: sellerStats?.totalProducts || 0,
      icon: Package,
      color: "bg-gradient-to-br from-emerald-500 to-emerald-600",
    },
    {
      title: "Total Earnings",
      value: sellerStats?.totalEarnings
        ? sellerStats.totalEarnings.toFixed(2)
        : "0.00",
      icon: DollarSign,
      color: "bg-gradient-to-br from-amber-500 to-amber-600",
      prefix: "₹",
    },
    {
      title: "This Week Orders",
      value: sellerStats?.thisWeek?.orders || 0,
      icon: Calendar,
      color: "bg-gradient-to-br from-purple-500 to-purple-600",
      growth: sellerStats?.weeklyGrowth?.orders || 0,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen  p-3 sm:p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
          <div className=" border border-red-200 rounded-lg sm:rounded-xl p-4 sm:p-6 text-center">
            <div className="text-red-600 mb-2">
              <svg
                className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-red-800 mb-2">
              Error loading dashboard
            </h3>
            <p className="text-sm sm:text-base text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchSellerStats}
              className="px-4 py-2 bg-red-600 text-white text-sm sm:text-base rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      {/* Header */}
      <div className=" shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
                Dashboard
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-gray-600">
                Welcome back! Here's what's happening with your store today.
              </p>
            </div>
            <div className="flex items-center">
              <button
                onClick={fetchSellerStats}
                disabled={loading}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors duration-200 font-medium"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh Data</span>
                <span className="sm:hidden">Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-6 sm:mb-8">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">
            Weekly Performance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* This Week */}
            <div className="p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg sm:rounded-xl">
              <h3 className="font-semibold text-blue-900 mb-2 sm:mb-3 text-sm sm:text-base">
                This Week
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-blue-700 text-xs sm:text-sm">Orders:</span>
                  <span className="font-bold text-blue-900 text-sm sm:text-base">
                    {sellerStats?.thisWeek?.orders || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-700 text-xs sm:text-sm">Earnings:</span>
                  <span className="font-bold text-blue-900 text-sm sm:text-base">
                    ₹{sellerStats?.thisWeek?.earnings?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </div>
            </div>

            {/* Last Week */}
            <div className="p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg sm:rounded-xl">
              <h3 className="font-semibold text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">
                Last Week
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 text-xs sm:text-sm">Orders:</span>
                  <span className="font-bold text-gray-900 text-sm sm:text-base">
                    {sellerStats?.lastWeek?.orders || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 text-xs sm:text-sm">Earnings:</span>
                  <span className="font-bold text-gray-900 text-sm sm:text-base">
                    ₹{sellerStats?.lastWeek?.earnings?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Growth Indicators */}
          {sellerStats?.weeklyGrowth && (
            <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">
                Week-over-Week Growth
              </h4>
              <div className="flex flex-wrap gap-2 sm:gap-4">
                <div
                  className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg ${
                    sellerStats.weeklyGrowth.orders >= 0
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  <span className="text-xs sm:text-sm font-medium">
                    Orders: {sellerStats.weeklyGrowth.orders >= 0 ? "+" : ""}
                    {sellerStats.weeklyGrowth.orders}
                  </span>
                </div>
                <div
                  className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg ${
                    sellerStats.weeklyGrowth.earnings >= 0
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  <span className="text-xs sm:text-sm font-medium">
                    Earnings:{" "}
                    {sellerStats.weeklyGrowth.earnings >= 0 ? "+" : ""}₹
                    {sellerStats.weeklyGrowth.earnings?.toFixed(2) || 0}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;