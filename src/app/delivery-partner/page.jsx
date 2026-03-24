"use client";

import DeliveryStatusBar from "@/components/(delivery)/Delivery-Statusbar";
import LiveOrders from "@/components/(delivery)/LiveOrders";
import { useEffect, useRef } from "react";
import {
  joinOrderRoom,
  leaveOrderRoom,
  onEvent,
  offEvent,
  updateLocation,
} from "@/lib/socket";

const Page = () => {
  const watchIdRef = useRef(null);
  const activeOrdersRef = useRef([]); 

  const stopTracking = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    activeOrdersRef.current.forEach((orderId) => {
      leaveOrderRoom("delivery", orderId);
    });

    activeOrdersRef.current = [];
  };

  const startGpsIfNeeded = () => {
    if (watchIdRef.current) return; 

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const location = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };

        console.log("📍 DELIVERY LOCATION", location);

        activeOrdersRef.current.forEach((orderId) => {
          updateLocation(orderId, location);
        });
      },
      (err) => {
        console.error("❌ GEO ERROR", err);
      },
      { enableHighAccuracy: true }
    );
  };

 useEffect(() => {
  const resumeOrders = async () => {
    try {
      const res = await fetch("/api/Delivery/orders/active-orders");
      const data = await res.json();
      
      
      if (data?.orders?.length) {
        data.orders.forEach((order) => {
          const orderId = order.orderId || order.id || order.id;
          console.log("🔍 Processing order:", orderId); 
          if (orderId && !activeOrdersRef.current.includes(orderId)) {
            activeOrdersRef.current.push(orderId);
            joinOrderRoom("delivery", orderId);
          }
        });
        startGpsIfNeeded();
      }
    } catch (err) {
      console.error("Resume orders error:", err);
    }
  };

  resumeOrders();
}, []);

  useEffect(() => {
    const handleDeliveryStarted = ({ orderId }) => {

      if (!activeOrdersRef.current.includes(orderId)) {
        activeOrdersRef.current.push(orderId);
        joinOrderRoom("delivery", orderId);
      }

      startGpsIfNeeded();
    };

    onEvent("delivery", "delivery-started", handleDeliveryStarted);

    return () => {
      offEvent("delivery", "delivery-started", handleDeliveryStarted);
      stopTracking();
    };
  }, []);

  return (
    <div>
      <DeliveryStatusBar />
      <LiveOrders />
    </div>
  );
};

export default Page;
