"use client";
import React from "react";
import { useUI } from "@/context/uiContext";
import { fetchFullLocation } from "@/lib/location";
import { Loader2, Navigation, MapPin, X } from "lucide-react";
import { useRouter } from "next/navigation";

const LocationPopup = () => {
  const {
    userLocation,
    loadingLocation,
    setLoadingLocation,
    updateLocation,
    setIsLocationPopupOpen,
  } = useUI();

  const router = useRouter()

  const hasLocation = userLocation?.state && userLocation?.pincode;

  const handleFetchLocation = async () => {
    try {
      setLoadingLocation(true);
      const location = await fetchFullLocation();
      updateLocation(location);
window.location.reload();
      setIsLocationPopupOpen(false);
    } catch (error) {
      console.log("Location fetch error:", error);
    } finally {
      setLoadingLocation(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => {
          if (hasLocation) setIsLocationPopupOpen(false);
        }}
      />
      <div className="relative w-[95%] sm:w-96 bg-white rounded-sm shadow-2xl border border-gray-200 p-5 z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-800">
              Your Location
            </h3>
          </div>
          {hasLocation && (
            <button
              onClick={() => {
                if (hasLocation) setIsLocationPopupOpen(false);
              }}
              className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close"
            >
              <X size={16} className="text-gray-500" />
            </button>
          )}
        </div>

        <div className="mb-5 p-3 rounded-sm bg-gray-50">
          {hasLocation ? (
            <div>
              <div className="text-sm font-medium text-gray-800">
                {userLocation.state}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Pincode: {userLocation.pincode}
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-500">
              Please share your location for quick delivery.
            </div>
          )}
        </div>

        <button
          onClick={handleFetchLocation}
          disabled={loadingLocation}
          className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 text-white rounded-sm hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loadingLocation ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Navigation className="h-4 w-4" />
          )}
          <span>
            {loadingLocation
              ? "Detecting location..."
              : hasLocation
                ? "Update Current Location"
                : "Use My Current Location"}
          </span>
        </button>
      </div>
    </div>
  );
};

export default LocationPopup;
