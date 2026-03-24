"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import {
  connectSocket,
  disconnectSocket,
  onEvent,
  offEvent,
  updateLocation,
  emitEvent,
} from "@/lib/socket";

const DeliveryContext = createContext();

export const DeliveryProvider = ({ children }) => {
  const [partner, setPartner] = useState(null);
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [otpSent, setOtpSent] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [activeDeliveries, setActiveDeliveries] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);

  const [partnerId, setPartnerId] = useState(null);
  const [registrationStep, setRegistrationStep] = useState(0);

  const fetchingPartner = useRef(false);

  const socketInitialized = useRef(false);
  const locationWatchId = useRef(null);

  const isCacheValid = (timestamp) => {
    return Date.now() - timestamp < 60 * 60 * 1000;
  };

  const getCachedPartnerData = () => {
    try {
      const partnerCache = localStorage.getItem("deliveryAuth");
      if (partnerCache) {
        const parsed = JSON.parse(partnerCache);
        if (isCacheValid(parsed.timestamp)) {
          return { partner: parsed.partner, isAuth: true };
        } else {
          localStorage.removeItem("deliveryAuth");
        }
      }
    } catch (error) {
      localStorage.removeItem("deliveryAuth");
    }
    return null;
  };

  const initializeDeliverySocket = (deliveryData) => {
    if (deliveryData && deliveryData.id && !socketInitialized.current) {
      try {
        console.log("🔌 Initializing delivery socket:", deliveryData.id);
        connectSocket({ id: deliveryData.id, role: "delivery" });
        socketInitialized.current = true;
      } catch (error) {
        console.error("Failed to initialize delivery socket:", error);
      }
    }
  };

  const startLocationTracking = (orderId) => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    console.log("📍 Starting location tracking for order:", orderId);

    locationWatchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };

        setCurrentLocation(location);

        if (delivery?.id) {
          updateLocation(delivery.id, { ...location, orderId });
        }
      },
      (error) => {
        console.error("Location error:", error);
        toast.error("Failed to get location. Please enable GPS.");
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      },
    );
  };

  const stopLocationTracking = () => {
    if (locationWatchId.current) {
      navigator.geolocation.clearWatch(locationWatchId.current);
      locationWatchId.current = null;
      console.log("📍 Stopped location tracking");
    }
  };

  const fetchPartner = async (force = false) => {
    if (!force && fetchingPartner.current) return;
    if (!force && isAuth && partner) return;

    try {
      fetchingPartner.current = true;
      setLoading(true);

      if (!force) {
        const cached = getCachedPartnerData();
        if (cached) {
          setPartner(cached.partner);
          setIsAuth(cached.isAuth);
          initializeDeliverySocket(cached.partner);
          setLoading(false);
          fetchingPartner.current = false;
          return;
        }
      }

      const { data } = await axios.get("/api/Delivery/profile/", {
        withCredentials: true,
      });

      if (data?.partner) {
        setPartner(data.partner);
        setIsAuth(true);
        initializeDeliverySocket(data.partner);
        localStorage.setItem(
          "deliveryAuth",
          JSON.stringify({ partner: data.partner, timestamp: Date.now() }),
        );
      } else {
        setPartner(null);
        setIsAuth(false);
        localStorage.removeItem("deliveryAuth");
        disconnectSocket("delivery");
      }
    } catch (error) {
      console.error("Failed to fetch partner:", error);
      const cached = getCachedPartnerData();
      if (cached) {
        setPartner(cached.partner);
        setIsAuth(cached.isAuth);
      } else {
        setPartner(null);
        setIsAuth(false);
        localStorage.removeItem("deliveryAuth");
      }
    } finally {
      setLoading(false);
      fetchingPartner.current = false;
    }
  };

  const requestOtp = async (phone) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.post(
        "/api/Delivery/auth/request-otp",
        { phone },
        { withCredentials: true },
      );
      toast.success(data.message || "OTP sent successfully");
      setOtpSent(true);
      return { success: true, otp: data?.otp };
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to send OTP");
      setOtpSent(false);
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const verifyOtp = async (phone, otp, router) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.post(
        "/api/Delivery/auth/verify-otp",
        { phone, otp },
        { withCredentials: true },
      );
      setPartner(data.partner);
      setIsAuth(true);
      initializeDeliverySocket(data.partner);
      localStorage.setItem(
        "deliveryAuth",
        JSON.stringify({ partner: data.partner, timestamp: Date.now() }),
      );

      toast.success("Delivery partner logged in successfully");

      if (router) router.push("/delivery-partner/");

      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.error || "OTP verification failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const logout = async (router) => {
    try {
      await axios.post(
        "/api/Delivery/auth/logout/",
        {},
        { withCredentials: true },
      );
      setPartner(null);
      stopLocationTracking();
      disconnectSocket("delivery");
      socketInitialized.current = false;
      setIsAuth(false);
      localStorage.removeItem("deliveryAuth");
      toast.success("Delivery partner logged out successfully");
      if (router) router.push("/auth/delivery-login");
    } catch (error) {
      toast.error("Failed to logout delivery partner");
    }
  };

  const updateProfile = async (profileData) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.put(
        "/api/Delivery/update-profile",
        profileData,
        { withCredentials: true },
      );
      setPartner(data.partner);
      localStorage.setItem(
        "deliveryAuth",
        JSON.stringify({ partner: data.partner, timestamp: Date.now() }),
      );
      toast.success(data.message || "Profile updated");
      return { success: true, partner: data.partner };
    } catch (error) {
      toast.error(error.response?.data?.error || "Profile update failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const fetchDeliveryOrders = async ({ status = "", page = 1 } = {}) => {
    try {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      params.append("page", page);

      const { data } = await axios.get(
        `/api/Delivery/orders?${params.toString()}`,
        { withCredentials: true },
      );

      return {
        success: true,
        orders: data.orders || [],
        pagination: data.pagination,
      };
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch orders");
      return { success: false, orders: [], pagination: null };
    }
  };

  const updateDeliveryOrderStatus = async (orderId, status) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.patch(
        `/api/Delivery/orders/status-update/${orderId}`,
        { status },
        { withCredentials: true },
      );
      toast.success(data.message || "Order status updated");
      return { success: true, order: data.order };
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update order status",
      );
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const clearRegistrationData = () => {
    setPartnerId(null);
    setRegistrationStep(0);
    localStorage.removeItem("partnerid");
    localStorage.removeItem("registration_step");
  };

  const saveRegistrationProgress = (id, step) => {
    if (id) {
      setPartnerId(id);
      localStorage.setItem("partnerid", id);
    }
    if (step !== undefined) {
      setRegistrationStep(step);
      localStorage.setItem("registration_step", step.toString());
    }
  };

  useEffect(() => {
    const savedPartnerId = localStorage.getItem("partner_id");
    const savedStep = localStorage.getItem("registration_step");

    if (savedPartnerId) setPartnerId(savedPartnerId);
    if (savedStep) setRegistrationStep(parseInt(savedStep));
  }, []);

  useEffect(() => {
    const initializePartner = async () => {
      const cached = getCachedPartnerData();
      if (cached) {
        setPartner(cached.partner);
        setIsAuth(cached.isAuth);
        initializeDeliverySocket(cached.partner);
        setLoading(false);
      } else {
        await fetchPartner();
      }
    };

    initializePartner();

    const refreshInterval = setInterval(
      () => {
        if (isAuth) fetchPartner(true);
      },
      2 * 60 * 1000,
    );

    return () => clearInterval(refreshInterval);
  }, []);
  return (
    <DeliveryContext.Provider
      value={{
        partner,
        setPartner,
        isAuth,
        loading,
        otpSent,
        setOtpSent,
        btnLoading,

        fetchPartner,
        requestOtp,
        verifyOtp,
        logout,
        updateProfile,

        fetchDeliveryOrders,
        updateDeliveryOrderStatus,

        partnerId,
        setPartnerId,
        registrationStep,
        setRegistrationStep,
        saveRegistrationProgress,
        clearRegistrationData,
      }}
    >
      {children}
    </DeliveryContext.Provider>
  );
};

export const useDelivery = () => {
  const context = useContext(DeliveryContext);
  if (!context) {
    throw new Error("useDelivery must be used within a DeliveryProvider");
  }
  return context;
};
