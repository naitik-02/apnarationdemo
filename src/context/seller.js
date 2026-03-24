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

const SellerContext = createContext();

export const SellerProvider = ({ children }) => {
  const [seller, setSeller] = useState(null);
  const [isSellerAuth, setIsSellerAuth] = useState(false);
  const [sellerLoading, setSellerLoading] = useState(true);
  const [otpSent, setOtpSent] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [nearbySellers, setNearbySellers] = useState([]);
  const [allSellers, setAllSellers] = useState([]);
  const [editSeller, setEditSeller] = useState(null);

  const fetchingSeller = useRef(false);
  const socketInitialized = useRef(false);

  const isCacheValid = (timestamp) => {
    return Date.now() - timestamp < 60 * 60 * 1000;
  };

  const getCachedSellerData = () => {
    try {
      const sellerCache = localStorage.getItem("sellerAuth");
      if (sellerCache) {
        const parsed = JSON.parse(sellerCache);
        if (isCacheValid(parsed.timestamp)) {
          return {
            seller: parsed.seller,
            isAuth: true,
          };
        } else {
          localStorage.removeItem("sellerAuth");
          return null;
        }
      }
    } catch (error) {
      console.warn("Failed to retrieve cached seller data:", error);
      localStorage.removeItem("sellerAuth");
    }
    return null;
  };

  const initializeSellerSocket = (sellerData) => {
    if (sellerData && sellerData.id && !socketInitialized.current) {
      try {
        console.log("🔌 Initializing seller socket:", sellerData.id);
        connectSocket({ id: sellerData.id, role: "seller" });
        socketInitialized.current = true;
      } catch (error) {
        console.error("Failed to initialize seller socket:", error);
      }
    }
  };

  const fetchSeller = async (force = false) => {
    if (!force && fetchingSeller.current) return;
    if (!force && isSellerAuth && seller) return;

    try {
      fetchingSeller.current = true;
      setSellerLoading(true);

      if (!force) {
        const cached = getCachedSellerData();
        if (cached) {
          setSeller(cached.seller);
          setIsSellerAuth(cached.isAuth);
          initializeSellerSocket(cached.seller);
          setSellerLoading(false);
          fetchingSeller.current = false;
          return;
        }
      }

      const { data } = await axios.get("/api/Seller/fetch/", {
        withCredentials: true,
      });
      console.log("sellerrrrrrrrrrrrrrr", data?.seller)

      if (data?.seller) {
        setSeller(data.seller);
        setIsSellerAuth(true);
        initializeSellerSocket(data.seller);
        localStorage.setItem(
          "sellerAuth",
          JSON.stringify({
            seller: data.seller,
            timestamp: Date.now(),
          }),
        );
      } else {
        setSeller(null);
        setIsSellerAuth(false);
        localStorage.removeItem("sellerAuth");
      }
    } catch (error) {
      console.error("Failed to fetch seller:", error);

      const cached = getCachedSellerData();
      if (cached) {
        setSeller(cached.seller);
        setIsSellerAuth(cached.isAuth);
        initializeSellerSocket(cached.seller);
        toast.info("Using cached data. Please check your connection.");
      } else {
        setSeller(null);
        setIsSellerAuth(false);
        disconnectSocket("seller");
        localStorage.removeItem("sellerAuth");
      }
    } finally {
      setSellerLoading(false);
      fetchingSeller.current = false;
    }
  };

  const requestSellerOtp = async (phone) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.post(
        "/api/Seller/request-otp/",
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

  const verifySellerOtp = async (phone, otp, router) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.post(
        "/api/Seller/verify-otp/",
        { phone, otp },
        { withCredentials: true },
      );

      setSeller(data.seller);
      setIsSellerAuth(true);
      initializeSellerSocket(data.seller);
      localStorage.setItem(
        "sellerAuth",
        JSON.stringify({
          seller: data.seller,
          timestamp: Date.now(),
        }),
      );

      toast.success("Seller logged in successfully");
      if (router) router.push("/seller/");
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.error || "OTP verification failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const logoutSeller = async (router) => {
    try {
      await axios.post("/api/Seller/logout/", {}, { withCredentials: true });
      setSeller(null);
      setIsSellerAuth(false);
      localStorage.removeItem("sellerAuth");
      Object.keys(localStorage)
        .filter((key) => key.startsWith("seller_"))
        .forEach((key) => localStorage.removeItem(key));

      disconnectSocket("seller");
      socketInitialized.current = false;
      toast.success("Seller logged out successfully");
      if (router) router.push("/");
    } catch (error) {
      toast.error("Failed to logout seller");
    }
  };

  const createSeller = async (formData, router) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.post("/api/Seller/register", formData, {
        withCredentials: true,
      });
      toast.success(data.message || "Seller created successfully");
      if (router) router.push("/auth/seller-login");
      return { success: true, seller: data.seller };
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create seller");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const updateSellerGeneral = async (generalData) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.put(
        `/api/Seller/general-update`,
        generalData,
        { withCredentials: true },
      );

      setSeller(data.seller);
      localStorage.setItem(
        "sellerAuth",
        JSON.stringify({
          seller: data.seller,
          timestamp: Date.now(),
        }),
      );

      toast.success(data.message || "General info updated");
      return { success: true, seller: data.seller };
    } catch (error) {
      toast.error(error.response?.data?.error || "General update failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const updateSellerLocation = async (locationData) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.put(
        `/api/Seller/location-update`,
        locationData,
        { withCredentials: true },
      );

      setSeller(data.seller);
      localStorage.setItem(
        "sellerAuth",
        JSON.stringify({
          seller: data.seller,
          timestamp: Date.now(),
        }),
      );

      toast.success(data.message || "Location updated");
      return { success: true, seller: data.seller };
    } catch (error) {
      toast.error(error.response?.data?.error || "Location update failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const updateSellerKycDocs = async (kycData) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.put(`/api/Seller/kyc-update`, kycData, {
        withCredentials: true,
      });

      setSeller(data.seller);
      localStorage.setItem(
        "sellerAuth",
        JSON.stringify({
          seller: data.seller,
          timestamp: Date.now(),
        }),
      );

      toast.success(data.message || "KYC documents submitted");
      return { success: true, seller: data.seller };
    } catch (error) {
      toast.error(error.response?.data?.error || "KYC update failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const updateSellerStatus = async (status) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.put(
        `/api/Seller/update-status`,
        { status },
        { withCredentials: true },
      );

      setSeller(data.seller);
      localStorage.setItem(
        "sellerAuth",
        JSON.stringify({
          seller: data.seller,
          timestamp: Date.now(),
        }),
      );

      toast.success(data.message || "Status updated");
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || "Status update failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const fetchAllSellers = async ({
    search = "",
    page = 1,
    limit = 10,
  } = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (page) params.append("page", page);
      if (limit) params.append("limit", limit);

      const { data } = await axios.get(
        `/api/Seller/all?${params.toString()}/`,
        { withCredentials: true },
      );
      setAllSellers(data.sellers);
      return { success: true, sellers: data.sellers };
    } catch (error) {
      console.error(error.response?.data?.error || "Failed to fetch sellers");
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const getSellerById = async (sellerId) => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/Admin/seller/${sellerId}`, {
        withCredentials: true,
      });
      return { success: true, seller: data.seller };
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to fetch seller");
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const updateSellerKycStatus = async (sellerId, status) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.put(
        `/api/Admin/seller/verify-seller/${sellerId}`,
        { status },
        { withCredentials: true },
      );
      toast.success(data.message || "KYC status updated");
      setSeller(data.seller);

      localStorage.setItem(
        "sellerAuth",
        JSON.stringify({
          seller: data.seller,
          timestamp: Date.now(),
        }),
      );

      fetchAllSellers();
      return { success: true, seller: data.seller };
    } catch (error) {
      toast.error(error.response?.data?.error || "KYC status update failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const deleteSeller = async (sellerId) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.delete(
        `/api/Admin/seller/delete-seller/${sellerId}`,
        { withCredentials: true },
      );
      toast.success(data.message || "Seller deleted successfully");
      fetchAllSellers();
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.error || "Delete failed");
      return { success: false };
    } finally {
      setBtnLoading(false);
    }
  };

  const fetchNearbySellers = async ({ latitude, longitude, radius = 5 }) => {
    try {
      setLoading(true);
      const { data } = await axios.post(
        "/api/Seller/sellers-nearby",
        { latitude, longitude, radius },
        { withCredentials: true },
      );
      setNearbySellers(data.sellers || []);
    } catch (error) {
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const updateSellerRating = async (sellerId, rating) => {
  try {
    const res = await fetch("/api/Admin/seller/update-rating", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sellerId, rating }),
      credentials: "include",
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.message);

    return { success: true, data };
  } catch (error) {
    console.error("Rating error:", error);
    return { success: false, error: error.message };
  }
};

  useEffect(() => {
    const initializeSeller = async () => {
      const cached = getCachedSellerData();
      if (cached) {
        setSeller(cached.seller);
        setIsSellerAuth(cached.isAuth);
        initializeSellerSocket(cached.seller);
        setSellerLoading(false);
      } else {
        await fetchSeller();
      }
    };

    initializeSeller();

    const refreshInterval = setInterval(
      () => {
        if (isSellerAuth) {
          fetchSeller(true);
        }
      },
      2 * 60 * 1000,
    );

    return () => clearInterval(refreshInterval);
  }, [isSellerAuth]);

  return (
    <SellerContext.Provider
      value={{
        seller,
        isSellerAuth,
        sellerLoading,
        otpSent,
        setOtpSent,
        btnLoading,
        loading,
        updateSellerRating,

        // Auth functions
        fetchSeller,
        requestSellerOtp,
        verifySellerOtp,
        logoutSeller,
        createSeller,

        // Update functions
        updateSellerGeneral,
        updateSellerLocation,
        updateSellerKycDocs,
        updateSellerStatus,

        // Seller management
        allSellers,
        fetchAllSellers,
        getSellerById,
        updateSellerKycStatus,
        deleteSeller,

        // Location
        fetchNearbySellers,
        nearbySellers,

        // Edit state
        editSeller,
        setEditSellerData: setEditSeller,
        clearEditSeller: () => setEditSeller(null),
      }}
    >
      {children}
    </SellerContext.Provider>
  );
};

export const useSeller = () => {
  const context = useContext(SellerContext);
  if (!context) {
    throw new Error("useSeller must be used within a SellerProvider");
  }
  return context;
};
