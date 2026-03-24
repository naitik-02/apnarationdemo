"use client";

import { useEffect, useState } from "react";
import { 
  Truck, 
  DollarSign, 
  Package, 
  Calendar, 
  TrendingUp,
  Clock,
  CheckCircle,
  RefreshCw 
} from "lucide-react";

const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
  prefix = "",
  suffix = "",
  subtitle = null,
}) => {
  return (
    <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div
          className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${color} group-hover:scale-110 transition-transform duration-300`}
        >
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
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
        {subtitle && (
          <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

const page = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch("/api/Delivery/analytics", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }

      const data = await response.json();
      
      if (data.success) {
        setAnalytics(data.analytics);
      } else {
        throw new Error(data.message || "Failed to load analytics");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const mainStats = analytics ? [
    {
      title: "Total Deliveries",
      value: analytics.overall?.totalOrders || 0,
      icon: Package,
      color: "bg-gradient-to-br from-blue-500 to-blue-600",
      subtitle: "All time"
    },
    {
      title: "Total Earnings",
      value: analytics.overall?.totalEarnings
        ? analytics.overall.totalEarnings.toFixed(2)
        : "0.00",
      icon: DollarSign,
      color: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      prefix: "₹",
      subtitle: "Lifetime revenue"
    },
    {
      title: "Today's Deliveries",
      value: analytics.today?.orders || 0,
      icon: Clock,
      color: "bg-gradient-to-br from-amber-500 to-amber-600",
      subtitle: `₹${analytics.today?.earnings?.toFixed(2) || "0.00"} earned`
    },
    {
      title: "This Week",
      value: analytics.weekly?.orders || 0,
      icon: TrendingUp,
      color: "bg-gradient-to-br from-purple-500 to-purple-600",
      subtitle: `₹${analytics.weekly?.earnings?.toFixed(2) || "0.00"} earned`
    },
  ] : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-3 sm:p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg sm:rounded-xl p-4 sm:p-6 text-center">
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
              onClick={fetchAnalytics}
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 flex items-center gap-2">
                <Truck className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
                Delivery Dashboard
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-gray-600">
                Track your deliveries and earnings in real-time.
              </p>
            </div>
            <div className="flex items-center">
              <button
                onClick={fetchAnalytics}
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
        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
          {mainStats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        {/* Performance Overview */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-6 sm:mb-8">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-blue-600" />
            Performance Overview
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {/* Today */}
            <div className="p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg sm:rounded-xl border border-blue-200">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <Clock className="w-4 h-4 text-blue-700" />
                <h3 className="font-semibold text-blue-900 text-sm sm:text-base">
                  Today
                </h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-blue-700 text-xs sm:text-sm">Deliveries:</span>
                  <span className="font-bold text-blue-900 text-sm sm:text-base">
                    {analytics?.today?.orders || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-700 text-xs sm:text-sm">Earnings:</span>
                  <span className="font-bold text-blue-900 text-sm sm:text-base">
                    ₹{analytics?.today?.earnings?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </div>
            </div>

            {/* This Week */}
            <div className="p-3 sm:p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg sm:rounded-xl border border-purple-200">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <Calendar className="w-4 h-4 text-purple-700" />
                <h3 className="font-semibold text-purple-900 text-sm sm:text-base">
                  This Week
                </h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-purple-700 text-xs sm:text-sm">Deliveries:</span>
                  <span className="font-bold text-purple-900 text-sm sm:text-base">
                    {analytics?.weekly?.orders || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-purple-700 text-xs sm:text-sm">Earnings:</span>
                  <span className="font-bold text-purple-900 text-sm sm:text-base">
                    ₹{analytics?.weekly?.earnings?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </div>
            </div>

            {/* This Month */}
            <div className="p-3 sm:p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg sm:rounded-xl border border-emerald-200">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <h3 className="font-semibold text-emerald-900 text-sm sm:text-base">
                  This Month
                </h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-emerald-700 text-xs sm:text-sm">Deliveries:</span>
                  <span className="font-bold text-emerald-900 text-sm sm:text-base">
                    {analytics?.monthly?.orders || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-emerald-700 text-xs sm:text-sm">Earnings:</span>
                  <span className="font-bold text-emerald-900 text-sm sm:text-base">
                    ₹{analytics?.monthly?.earnings?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Extended Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Yearly Performance */}
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-4 text-base sm:text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-600" />
              Yearly Performance
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
                <span className="text-amber-700 text-sm font-medium">Total Deliveries:</span>
                <span className="font-bold text-amber-900 text-lg">
                  {analytics?.yearly?.orders || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
                <span className="text-amber-700 text-sm font-medium">Total Earnings:</span>
                <span className="font-bold text-amber-900 text-lg">
                  ₹{analytics?.yearly?.earnings?.toFixed(2) || "0.00"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-4 text-base sm:text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Quick Stats
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-blue-700 text-sm font-medium">Avg. per Delivery:</span>
                <span className="font-bold text-blue-900 text-lg">
                  ₹{analytics?.overall?.totalOrders > 0 
                    ? (analytics.overall.totalEarnings / analytics.overall.totalOrders).toFixed(2)
                    : "0.00"}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-blue-700 text-sm font-medium">Daily Average:</span>
                <span className="font-bold text-blue-900 text-lg">
                  {analytics?.yearly?.orders > 0
                    ? Math.round(analytics.yearly.orders / 365)
                    : 0} deliveries
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default page;