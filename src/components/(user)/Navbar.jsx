"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  ShoppingCart,
  User,
  ChevronDown,
  Store,
  Mic,
  MicOff,
  Bike,
  X,
  Menu,
} from "lucide-react";
import Image from "next/image";
import Menudropdown from "./Menudropdown";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSettingContext } from "@/context/setting";
import { useUser } from "@/context/user";
import { useCart } from "@/context/cart";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { useUI } from "@/context/uiContext";
import LocationSelector from "../LocationSelector";
import LocationPopup from "../LocationPopup";

const BTN_HEIGHT = "h-9 md:h-10";

const Navbar = ({ onCartClick }) => {
  const { user, isAuth, loading, logoutUser } = useUser();
  const {
    setLoginOpen,
    setSellerLoginOpen,

    setDeliveryLoginOpen,
    userLocation,
    isLocationPopupOpen,
        setIsLocationPopupOpen,
  } = useUI();

  const router = useRouter();
  const { cart } = useCart();
  const { setting } = useSettingContext();
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const searchSuggestions = [
    "bread",
    "eggs",
    "snacks",
    "milk",
    "butter",
    "tea",
  ];
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (searchQuery !== "") return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % searchSuggestions.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [searchQuery]);

  useEffect(() => {
    if (!searchQuery.trim()) return;
    const delay = setTimeout(() => {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }, 300);
    return () => clearTimeout(delay);
  }, [searchQuery, router]);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  const handleVoiceSearch = () => {
    if (listening) {
      SpeechRecognition.stopListening();
      resetTranscript();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({
        continuous: false,
        language: "en-IN",
      });
    }
  };

  useEffect(() => {
    if (transcript?.trim()) setSearchQuery(transcript);
  }, [transcript]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (!e.target.value) resetTranscript();
  };

const closeAllOverlays = () => {
  setIsAccountDropdownOpen(false);
  if (userLocation?.district) setIsLocationPopupOpen(false); // guard
};

  const cartCount = cart?.items?.length > 0;

  return (
    <>
      <nav className="w-full bg-white">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex items-center gap-2 py-3 md:py-4">
            {" "}
            <Link href="/" className="flex-shrink-0">
              <div className="relative h-11 w-32 sm:h-13 sm:w-36 md:h-14 md:w-40">
                <Image
                  src={setting?.logo?.trim() || "/default-logo.png"}
                  alt="Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>
            <div className="flex-shrink-0 min-w-0 max-w-[120px] sm:max-w-[160px] md:max-w-none overflow-hidden">
              <LocationSelector
                userLocation={userLocation}
                toggleLocationPopup={() => setIsLocationPopupOpen((v) => !v)}
                toggleAccountDropdown={() =>
                  setIsAccountDropdownOpen((v) => !v)
                }
              />
            </div>
            <div className="hidden md:flex flex-1 min-w-0 px-2 lg:px-4">
              <SearchBar
                searchQuery={searchQuery}
                onChange={handleSearchChange}
                placeholder={`"${searchSuggestions[currentIndex]}"`}
                showPlaceholder={!searchQuery}
                onVoice={handleVoiceSearch}
                listening={listening}
                showVoice={mounted && browserSupportsSpeechRecognition}
              />
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 flex-shrink-0 ml-auto md:ml-0">
              <button
                onClick={() => setDeliveryLoginOpen(true)}
                className="hidden md:flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 h-8 sm:h-9 md:h-12 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-sm transition"
              >
                <Bike
                  strokeWidth={2}
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5"
                />
                <span className="text-xs md:text-sm font-bold">Delivery</span>
              </button>

              <button
                onClick={() => setSellerLoginOpen(true)}
                className="hidden md:flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 h-8 sm:h-9 md:h-12 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-sm transition"
              >
                <Store
                  strokeWidth={2}
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5"
                />
                <span className="text-xs md:text-sm font-bold">Seller</span>
              </button>

              {cartCount ? (
                <>
                  <button
                    onClick={onCartClick}
                    className="md:hidden relative flex items-center justify-center w-9 h-9 text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-sm transition-all duration-200"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center shadow-lg">
                      {cart?.totalItems}
                    </span>
                  </button>
                  <button
                    onClick={onCartClick}
                    className="hidden md:flex relative cursor-pointer gap-1.5 sm:gap-2 items-center bg-orange-600 justify-center px-2 sm:px-3 md:px-4 h-8 sm:h-9 md:h-12 text-white hover:bg-orange-500 rounded-sm transition-all duration-200"
                  >
                    <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-white flex-shrink-0" />
                    <span className="text-white font-bold text-[10px] sm:text-xs md:text-sm whitespace-nowrap leading-tight">
                      {cart?.totalItems} items{" "}
                      <br className="hidden md:block" />
                      <span className="md:hidden">・</span>₹{cart?.totalAmount}
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    disabled
                    className="md:hidden relative flex items-center justify-center w-9 h-9 text-gray-400 bg-gray-100 rounded-sm cursor-not-allowed"
                  >
                    <ShoppingCart className="h-5 w-5" />
                  </button>
                  <button
                    disabled
                    className="hidden md:flex relative gap-1.5 sm:gap-2 items-center justify-center px-2 sm:px-3 md:px-4 h-8 sm:h-9 md:h-12 text-gray-400 bg-gray-100 rounded-sm cursor-not-allowed"
                  >
                    <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 flex-shrink-0" />
                    <span className="font-bold text-[10px] sm:text-xs md:text-sm">
                      My Cart
                    </span>
                  </button>
                </>
              )}

              <div className="relative h-full hidden md:flex items-center">
                {!loading && isAuth ? (
                  <button
                    onClick={() => setIsAccountDropdownOpen((v) => !v)}
                    className="flex items-center gap-1 sm:gap-2 px-1 sm:px-2 md:px-3 h-8 sm:h-9 md:h-12 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-sm transition-all duration-200"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center shadow-sm flex-shrink-0">
                      <User className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-white" />
                    </div>
                    <div className="hidden lg:flex flex-col items-start">
                      <span className="text-sm font-medium text-gray-700">
                        Account
                      </span>
                      <span className="text-xs text-gray-500">
                        {user?.phone}
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-gray-500 hidden lg:block" />
                  </button>
                ) : (
                  <button
                    onClick={() => setLoginOpen(true)}
                    className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 h-8 sm:h-9 md:h-12 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-sm transition"
                  >
                    <span className="text-[11px] sm:text-xs md:text-sm font-bold text-gray-700">
                      Login
                    </span>
                  </button>
                )}

                {isAccountDropdownOpen && (
                  <Menudropdown
                    user={user}
                    logoutUser={logoutUser}
                    setIsAccountDropdownOpen={setIsAccountDropdownOpen}
                  />
                )}
              </div>

              <button
                onClick={() => setIsSideMenuOpen(true)}
                className="md:hidden flex items-center justify-center w-9 h-9 bg-gray-100 text-gray-700 hover:bg-gray-100 rounded-sm transition-colors"
              >
                <Menu className="h-7 w-6" />
              </button>
            </div>
          </div>

          <div className="md:hidden pb-2.5 pt-0.5">
            <SearchBar
              searchQuery={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search products, brands..."
              showPlaceholder={false}
              onVoice={handleVoiceSearch}
              listening={listening}
              showVoice={mounted && browserSupportsSpeechRecognition}
              rounded
            />
          </div>
        </div>

       {isLocationPopupOpen && <LocationPopup />}
      </nav>

    {(isAccountDropdownOpen || isLocationPopupOpen) && (
  <div
    className="fixed inset-0 z-20 bg-black/10"
    onClick={() => {
      setIsAccountDropdownOpen(false);
      if (userLocation?.district) setIsLocationPopupOpen(false); 
    }}
  />
)}

      {isSideMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setIsSideMenuOpen(false)}
          />
          <div className="fixed top-0 left-0 h-full w-72 bg-white z-50 shadow-2xl md:hidden flex flex-col">
            <div className="flex items-center justify-between px-4 h-16 border-b border-gray-100">
              <div className="relative h-9 w-28">
                <Image
                  src={setting?.logo?.trim() || "/default-logo.png"}
                  alt="Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <button
                onClick={() => setIsSideMenuOpen(false)}
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-sm transition-colors"
              >
                <X className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {/* Auth Section */}
              <div className="px-4 py-4 border-b border-gray-100">
                {!loading && isAuth ? (
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-800">
                        Account
                      </div>
                      <div className="text-xs text-gray-500">{user?.phone}</div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setLoginOpen(true);
                      setIsSideMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-sm text-sm font-semibold transition-colors"
                  >
                    <User className="h-4 w-4" />
                    Login / Sign Up
                  </button>
                )}
              </div>

              <div className="py-2">
                <SideMenuItem
                  icon={<Bike className="h-5 w-5 text-gray-500" />}
                  label="Delivery Partner"
                  onClick={() => {
                    setDeliveryLoginOpen(true);
                    setIsSideMenuOpen(false);
                  }}
                />
                <SideMenuItem
                  icon={<Store className="h-5 w-5 text-gray-500" />}
                  label="Seller"
                  onClick={() => {
                    setSellerLoginOpen(true);
                    setIsSideMenuOpen(false);
                  }}
                />

                {isAuth && (
                  <>
                    <Link
                      href="/account"
                      onClick={() => setIsSideMenuOpen(false)}
                    >
                      <SideMenuItem
                        icon={<User className="h-5 w-5 text-gray-500" />}
                        label="Account"
                      />
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setIsSideMenuOpen(false)}
                    >
                      <SideMenuItem
                        icon={
                          <ShoppingCart className="h-5 w-5 text-gray-500" />
                        }
                        label="My Orders"
                      />
                    </Link>
                    <Link
                      href="/account/address"
                      onClick={() => setIsSideMenuOpen(false)}
                    >
                      <SideMenuItem
                        icon={
                          <svg
                            className="h-5 w-5 text-gray-500"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            viewBox="0 0 24 24"
                          >
                            <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        }
                        label="My Addresses"
                      />
                    </Link>
                    <button
                      className="w-full"
                      onClick={() => {
                        logoutUser();
                        setIsSideMenuOpen(false);
                      }}
                    >
                      <SideMenuItem
                        icon={
                          <svg
                            className="h-5 w-5 text-red-500"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            viewBox="0 0 24 24"
                          >
                            <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                        }
                        label="Logout"
                        labelClass="text-red-600"
                      />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

const SearchBar = ({
  searchQuery,
  onChange,
  placeholder,
  showPlaceholder,
  onVoice,
  listening,
  showVoice,
}) => (
  <div className="relative flex items-center w-full h-10 bg-gray-50 border border-gray-200 rounded-full focus-within:border-green-500 focus-within:bg-white transition-colors">
    <Search className="absolute left-3 h-4 w-4 text-gray-400 pointer-events-none" />
    <input
      type="text"
      value={searchQuery}
      onChange={onChange}
      className="w-full h-full  bg-transparent pl-9 pr-10 text-xs text-gray-800 placeholder-gray-400 focus:outline-none"
      placeholder="Search for products, categories"
    />
    {showPlaceholder && !searchQuery && (
      <span className="absolute right-12 text-xs text-gray-400 pointer-events-none truncate hidden lg:block">
        Try "{placeholder}"
      </span>
    )}
    {showVoice && (
      <button
        type="button"
        onClick={onVoice}
        className={`absolute right-1 flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
          listening
            ? "bg-red-500 text-white"
            : "bg-green-500 text-white hover:bg-green-600"
        }`}
      >
        {listening ? (
          <MicOff className="h-3.5 w-3.5 animate-pulse" />
        ) : (
          <Mic className="h-3.5 w-3.5" />
        )}
      </button>
    )}
  </div>
);

const SideMenuItem = ({
  icon,
  label,
  onClick,
  labelClass = "text-gray-800",
}) => (
  <div
    onClick={onClick}
    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer"
  >
    {icon}
    <span className={`text-sm font-medium ${labelClass}`}>{label}</span>
  </div>
);

export default Navbar;
