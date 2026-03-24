"use client";
import React, { useEffect, useState, useRef } from "react";
import { Search, Store, Check } from "lucide-react";
import { useSeller } from "@/context/seller";
import { useUser } from "@/context/user";

const SelectShop = ({
  selectedAddress,
  selectedSeller,
  setSelectedSeller,
  setDistance,
}) => {
  const { fetchNearbySellers, nearbySellers, loading } = useSeller();
  const { isAuth } = useUser();
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (selectedAddress && isAuth) {
      fetchNearbySellers({
        latitude: selectedAddress.latitude,
        longitude: selectedAddress.longitude,
      });
    }
  }, [selectedAddress]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredSellers = nearbySellers?.filter((shop) =>
    shop.storeName.toLowerCase().includes(search.toLowerCase())
  );

  const selectedShopName = nearbySellers?.find((s) => s.id === selectedSeller)?.storeName;

  const handleSelect = (shop) => {
    setSelectedSeller(shop.id);
    setDistance(shop.distance_km);
    setSearch("");
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      {/* Search Input */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          placeholder={selectedShopName || "Search shops..."}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
        />
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-52 overflow-y-auto">
          {loading && (
            <p className="text-xs text-gray-500 px-4 py-3">Loading nearby shops...</p>
          )}

          {!loading && filteredSellers?.length === 0 && (
            <p className="text-xs text-gray-500 px-4 py-3">No shops found</p>
          )}

          {!loading &&
            filteredSellers?.map((shop) => (
              <button
                key={shop.id}
                onClick={() => handleSelect(shop)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-orange-50 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Store size={14} className="text-gray-400 shrink-0" />
                  <span className="text-gray-800">{shop.storeName}</span>
                </div>
                {selectedSeller === shop.id && (
                  <Check size={14} className="text-orange-500 shrink-0" />
                )}
              </button>
            ))}
        </div>
      )}
    </div>
  );
};

export default SelectShop;