"use client";

import { useState } from "react";
import axios from "axios";
import { Bell, Wifi, WifiOff, CheckCircle, XCircle } from "lucide-react";
import { useDelivery } from "@/context/deliveryContext";

const DeliveryStatusBar = () => {
  const [loading, setLoading] = useState(false);
  const { partner, setPartner } = useDelivery();

  const sendLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        return reject("Geolocation not supported");
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          try {
            await axios.put(
              "/api/Delivery/location-update",
              { latitude, longitude },
              { withCredentials: true },
            );
            resolve({ latitude, longitude });
          } catch (err) {
            reject("API failed");
          }
        },
        () => reject("Permission denied"),
      );
    });
  };

  const toggleOnlineStatus = async () => {
    const newStatus = !partner.isOnline;

    setPartner((prev) => ({
      ...prev,
      isOnline: newStatus,
      isAvailable: newStatus ? prev.isAvailable : false,
    }));

    try {
      setLoading(true);

      const { data } = await axios.put(
        "/api/Delivery/online-status",
        { isOnline: newStatus },
        { withCredentials: true },
      );

      setPartner(data.partner);

      localStorage.setItem(
        "deliveryAuth",
        JSON.stringify({ partner: data.partner, timestamp: Date.now() }),
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async () => {
    if (!partner.isOnline) {
      alert("Please go online first");
      return;
    }
    const newStatus = !partner.isAvailable;

    setPartner((prev) => ({
      ...prev,
      isAvailable: newStatus,
    }));

    try {
      setLoading(true);

      const { data } = await axios.put(
        "/api/Delivery/available-status",
        { isAvailable: newStatus },
        { withCredentials: true },
      );

      setPartner(data.partner);

      localStorage.setItem(
        "deliveryAuth",
        JSON.stringify({ partner: data.partner, timestamp: Date.now() }),
      );

      if (newStatus) {
        try {
          await sendLocation();
        } catch (err) {
          alert("Location permission is required to go available");
          setPartner((prev) => ({ ...prev, isAvailable: false }));
          return;
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white border-b px-6 py-5 flex items-center justify-between">
      <div>
        <h1 className="text-[26px] font-semibold text-[#ff6b57] leading-tight">
          Hello {partner?.name || "Lorem Ipsum"}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Here is the overall update on the orders placed by user
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleOnlineStatus}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition
            ${
              partner?.isOnline
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-600"
            }`}
        >
          {partner?.isOnline ? <Wifi size={16} /> : <WifiOff size={16} />}
          {partner?.isOnline ? "Online" : "Offline"}
        </button>

        <button
          onClick={toggleAvailability}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition
    ${
      partner?.isAvailable
        ? "bg-blue-100 text-blue-700"
        : "bg-gray-100 text-gray-600"
    }`}
        >
          {partner?.isAvailable ? (
            <CheckCircle size={16} />
          ) : (
            <XCircle size={16} />
          )}
          {partner?.isAvailable ? "Available" : "Not Available"}
        </button>
      </div>
    </div>
  );
};

export default DeliveryStatusBar;
