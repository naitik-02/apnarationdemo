"use client";
import { createContext, useContext, useEffect, useState } from "react";
const UIContext = createContext();
import axios from "axios";
const defaultLocation = {
  latitude: "",
  longitude: "",
  district: "",
  state: "",
  city: "",
  pincode: "",
};
export const UIProvider = ({ children }) => {
  const [loginOpen, setLoginOpen] = useState(false);
  const [sellerLoginOpen, setSellerLoginOpen] = useState(false);
  const [deliveryLoginOpen, setDeliveryLoginOpen] = useState(false);
  const [activeOrders, setActiveOrders] = useState(null);
  const [userLocation, setUserLocation] = useState(defaultLocation);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [isLocationPopupOpen, setIsLocationPopupOpen] = useState(false);
  const [redirectPath, setRedirectPath] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("userLocation");
      if (saved) setUserLocation(JSON.parse(saved));
      else setIsLocationPopupOpen(true);
    } catch {
      setIsLocationPopupOpen(true);
    }
  }, []);

  const updateLocation = (location) => {
    setUserLocation(location);
    localStorage.setItem("userLocation", JSON.stringify(location));
    document.cookie = `lat=${location.latitude}; path=/; max-age=2592000; SameSite=Lax`;
    document.cookie = `lng=${location.longitude}; path=/; max-age=2592000; SameSite=Lax`;
    document.cookie = `city=${location.city}; path=/; max-age=2592000; SameSite=Lax`;
  };

  const fetchSellerDistances = async (items = []) => {
    try {
      const loc = JSON.parse(localStorage.getItem("userLocation") || "null");
      if (!loc?.latitude || !loc?.longitude) return {};
      const sellerIds = [
        ...new Set(
          items
            .map((item) => item.sellerId)
            .filter(Boolean)
            .map(String),
        ),
      ];

      if (sellerIds.length === 0) return {};
      const res = await axios.get(
        `/api/User/seller-distance?lat=${loc.latitude}&lng=${loc.longitude}&ids=${sellerIds.join(",")}`,
      );
      return res.data.distances || {};
    } catch {
      return {};
    }
  };

  return (
    <UIContext.Provider
      value={{
        loginOpen,
        setLoginOpen,
        sellerLoginOpen,
        setSellerLoginOpen,
        userLocation,
        setRedirectPath,
        redirectPath,
        deliveryLoginOpen,
        setDeliveryLoginOpen,
        setUserLocation,
        activeOrders,
        setActiveOrders,
        fetchSellerDistances,
        updateLocation,
        loadingLocation,
        setLoadingLocation,
        isLocationPopupOpen,
        setIsLocationPopupOpen,
      }}
    >
      {children}
    </UIContext.Provider>
  );
};
export const useUI = () => useContext(UIContext);
