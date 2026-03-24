"use client";

import {
  joinOrderRoom,
  leaveOrderRoom,
  onEvent,
  offEvent,
  getSocket,
} from "@/lib/socket";
import { useMemo, useEffect, useRef, useState } from "react";

function distanceKm(a, b) {
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) ** 2;

  return R * (2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
}

export default function LiveTrackingMap({ selectedOrder }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({ customer: null, rider: null });
  const routeLayerRef = useRef(null);

  const [liveRider, setLiveRider] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const customerCoords =
    selectedOrder?.address?.location?.coordinates || null;

    console.log("sengrjoeg",selectedOrder)

  const customerLatLng = useMemo(() => {
    if (!customerCoords) return null;
    return [customerCoords[1], customerCoords[0]];
  }, [customerCoords]);

  const riderLatLng = useMemo(() => {
    if (!liveRider) return null;
    return [liveRider[1], liveRider[0]];
  }, [liveRider]);

  // 📡 Socket logic
  useEffect(() => {
    if (!selectedOrder?._id) return;

    console.log("🔌 Setting up socket for order:", selectedOrder._id);

    // ✅ Check if socket is connected
    const userSocket = getSocket("user");
    if (!userSocket || !userSocket.connected) {
      console.warn("⚠️ User socket not connected yet");
      return;
    }

    // ✅ Join the order room
    joinOrderRoom("user", selectedOrder._id);

    // ✅ Listen for live location updates
    const handleLiveLocation = ({ location }) => {
      console.log("📍 USER RECEIVED LOCATION:", location); // ✅ ADD THIS
      setLiveRider([location.lng, location.lat]);
    };

    onEvent("user", "live-location", handleLiveLocation);

    // ✅ Cleanup
    return () => {
      console.log("🔌 Cleaning up socket for order:", selectedOrder._id);
      offEvent("user", "live-location", handleLiveLocation);
      leaveOrderRoom("user", selectedOrder._id);
    };
  }, [selectedOrder?._id]);

  // 🗺 Map + routing
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !mapRef.current ||
      !customerLatLng ||
      !riderLatLng
    )
      return;

    let mounted = true;

    import("leaflet").then((L) => {
      if (!mounted) return;
      import("leaflet/dist/leaflet.css");

      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
        iconUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
        shadowUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      });

      const customerIcon = L.divIcon({
        html: "🏠",
        className: "text-2xl",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const riderIcon = L.divIcon({
        html: "🚚",
        className: "text-2xl animate-pulse",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      if (!mapInstanceRef.current) {
        const map = L.map(mapRef.current).setView(riderLatLng, 13);
        mapInstanceRef.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
        }).addTo(map);

        markersRef.current.customer = L.marker(customerLatLng, {
          icon: customerIcon,
        }).addTo(map);

        markersRef.current.rider = L.marker(riderLatLng, {
          icon: riderIcon,
        }).addTo(map);

        setTimeout(() => map.invalidateSize(), 100);
      } else {
        // ✅ Update marker positions
        markersRef.current.customer?.setLatLng(customerLatLng);
        markersRef.current.rider?.setLatLng(riderLatLng);
      }

      const fetchRoute = async () => {
        setIsLoading(true);
        try {
          const res = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${liveRider[0]},${liveRider[1]};${customerCoords[0]},${customerCoords[1]}?overview=full&geometries=geojson`
          );
          const data = await res.json();

          if (data.routes?.length) {
            const route = data.routes[0];
            const coords = route.geometry.coordinates.map(([lng, lat]) => [
              lat,
              lng,
            ]);

            // ✅ Remove old route
            if (routeLayerRef.current) {
              mapInstanceRef.current.removeLayer(routeLayerRef.current);
            }

            // ✅ Draw new route
            routeLayerRef.current = L.polyline(coords, {
              color: "#2563eb",
              weight: 6,
              opacity: 0.7,
            }).addTo(mapInstanceRef.current);

            // ✅ Fit bounds to show both markers
            mapInstanceRef.current.fitBounds(
              L.latLngBounds([customerLatLng, riderLatLng]),
              { padding: [60, 60] }
            );

            setRouteInfo({
              distance: (route.distance / 1000).toFixed(2),
              time: Math.ceil(route.duration / 60),
            });
          }
        } catch (err) {
          console.error("❌ Route fetch error:", err);
          if (routeLayerRef.current) {
            mapInstanceRef.current.removeLayer(routeLayerRef.current);
          }
        } finally {
          setIsLoading(false);
        }
      };

      fetchRoute();
    });

    return () => {
      mounted = false;
    };
  }, [customerLatLng, riderLatLng, customerCoords, liveRider]);

  if (!customerLatLng) {
    return (
      <div className="p-6 text-center text-gray-500">
        ❌ Customer location not available
      </div>
    );
  }

  if (!riderLatLng) {
    return (
      <div className="p-6 text-center text-gray-500">
        📍 Waiting for delivery partner location…
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-4 p-4 rounded-xl bg-blue-50 border border-blue-200">
        <p className="font-bold text-blue-900">🚚 Live Tracking Active</p>
        {isLoading && (
          <p className="text-sm mt-1 text-blue-600">⏳ Calculating route...</p>
        )}
        {routeInfo && (
          <p className="text-sm mt-1 text-blue-700">
            📏 {routeInfo.distance} km • ⏱️ ~{routeInfo.time} mins away
          </p>
        )}
      </div>

      <div ref={mapRef} className="w-full h-[500px] rounded-xl border shadow-lg" />
    </div>
  );
}