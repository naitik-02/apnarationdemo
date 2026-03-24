"use client";
import React, { useEffect, useState } from "react";
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  ChevronRight,
  Tag,
  Store,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { useUser } from "@/context/user";
import { useUI } from "@/context/uiContext";
import { useSettingContext } from "@/context/setting";
// ✅ Same helper as Checkout — last slab fallback for out-of-range distances
const getDeliveryChargeForDistance = (dist, setting) => {
  if (!setting) return 0;
  const slabs = setting.distance_slabs;
  if (!slabs?.length || dist === null) return setting.default_delivery_charge || 0;
  const matched = slabs.find((s) => dist >= s.min_km && dist <= s.max_km);
  if (matched) return matched.price;
  const sortedSlabs = [...slabs].sort((a, b) => b.max_km - a.max_km);
  if (dist > sortedSlabs[0].max_km) return sortedSlabs[0].price;
  return setting.default_delivery_charge || 0;
};
const groupBySeller = (items = []) => {
  const groups = {};
  for (const item of items) {
    const key = item.sellerId != null ? String(item.sellerId) : "unknown";
    if (!groups[key]) {
      groups[key] = {
        sellerId: key,
        storeName: item.seller?.storeName || item.storeName || null,
        items: [],
      };
    }
    groups[key].items.push(item);
  }
  return Object.values(groups);
};
const MiniCheckout = ({
  isOpen,
  onClose,
  cart,
  updateCartItem,
  removeFromCart,
  onProceedToCheckout,
}) => {
  // ✅ All hooks BEFORE early return
  const { setLoginOpen, setRedirectPath, fetchSellerDistances } = useUI();
  const { isAuth } = useUser();
  const { setting } = useSettingContext();
  const [sellerDistances, setSellerDistances] = useState({});
  // ✅ Stable string dep instead of cart?.items array reference
  const sellerIdKey =
    cart?.items?.map((i) => i.sellerId).filter(Boolean).join(",") ?? "";
  useEffect(() => {
    if (!isOpen || !sellerIdKey) {
      setSellerDistances({});
      return;
    }
    let cancelled = false;
    fetchSellerDistances(cart.items).then((distances) => {
      if (!cancelled) setSellerDistances(distances || {});
    });
    return () => { cancelled = true; };
  }, [isOpen, sellerIdKey]); // ✅ stable deps

  // ✅ Lock body scroll when drawer is open — prevents background content shift/glitter
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // ✅ Early return AFTER hooks
  if (!isOpen) return null;
  const hasItems = cart?.items?.length > 0;
  const sellerGroups =
    cart?.sellerGroups?.length > 0
      ? cart.sellerGroups
      : groupBySeller(cart?.items || []);
  // ✅ Effective distance = max among all sellers (same logic as Checkout)
  const effectiveDistance = (() => {
    const distances = sellerGroups
      .map((g) => sellerDistances[String(g.sellerId)])
      .filter((d) => d !== null && d !== undefined);
    return distances.length ? Math.max(...distances) : null;
  })();
  const isFreeDelivery =
    hasItems &&
    cart.totalAmount >= (setting?.free_delivery_threshold || Infinity);
  // ✅ Uses slab logic with last-slab fallback
  const deliveryCharge = (() => {
    if (!setting || !hasItems) return 0;
    if (isFreeDelivery) return 0;
    return getDeliveryChargeForDistance(effectiveDistance, setting);
  })();
  const platformFee = setting?.platform_fee || 0;
  const grandTotal = (cart?.totalAmount || 0) + deliveryCharge + platformFee;
  const amountForFreeDelivery = setting?.free_delivery_threshold
    ? Math.max(0, setting.free_delivery_threshold - (cart?.totalAmount || 0))
    : null;
  const totalSavings =
    cart?.items?.reduce((acc, item) => {
      const original = item.price || 0;
      const final = item.finalPrice || 0;
      if (original > final) acc += (original - final) * item.quantity;
      return acc;
    }, 0) || 0;
  return (
    <>
      {/* ✅ willChange + translateZ forces overlay onto its own GPU layer → no background repaint */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
        style={{ willChange: "opacity", transform: "translateZ(0)" }}
      />
      {/* ✅ translateZ(0) promotes drawer to own compositing layer — stops flicker on fast scroll */}
      <div
        className="fixed right-0 top-0 h-full w-full sm:w-[380px] bg-white z-50 shadow-2xl flex flex-col animate-slide-in overflow-hidden"
        style={{ willChange: "transform", transform: "translateZ(0)" }}
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between px-4 py-3.5 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-gray-900 tracking-tight">
              My Cart
            </h2>
            {hasItems && (
              <span className="text-[11px] font-semibold bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">
                {cart.items.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close cart"
          >
            <X size={16} className="text-gray-500" />
          </button>
        </div>
        {/* ✅ overscroll-contain stops scroll from propagating to background page */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Delivery ETA banner */}
          {hasItems && (
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-green-50 border-b border-green-100">
              <div className="w-8 h-8 flex-shrink-0 bg-white rounded-full flex items-center justify-center border-2 border-green-500">
                <div className="w-4 h-4 border-[2.5px] border-green-500 border-t-transparent rounded-full animate-spin-slow" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-900">
                  Delivery in 30 minutes
                </p>
                <p className="text-[11px] text-gray-500">
                  {cart.items.length} item{cart.items.length > 1 ? "s" : ""} in
                  shipment
                </p>
              </div>
            </div>
          )}
          {/* Free delivery progress */}
          {hasItems && !isFreeDelivery && amountForFreeDelivery > 0 && (
            <div className="px-4 py-2 bg-orange-50 border-b border-orange-100">
              <p className="text-[11px] text-orange-700 font-medium mb-1">
                Add <span className="font-bold">₹{amountForFreeDelivery}</span>{" "}
                more for FREE delivery!
              </p>
              <div className="h-1 bg-orange-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      100,
                      (cart.totalAmount / setting.free_delivery_threshold) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}
          {isFreeDelivery && (
            <div className="px-4 py-2 bg-green-50 border-b border-green-100">
              <p className="text-[11px] text-green-700 font-semibold">
                🎉 You've unlocked FREE delivery!
              </p>
            </div>
          )}
          {/* Empty state */}
          {!hasItems ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                <ShoppingCart size={24} className="text-gray-400" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                Your cart is empty
              </h3>
              <p className="text-xs text-gray-500 mb-5">
                Add items to get started
              </p>
              <button
                onClick={onClose}
                className="px-5 py-2 bg-orange-600 text-white text-xs font-semibold rounded-sm hover:bg-orange-700 transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <>
              <div className="px-4 py-3 space-y-4">
                {sellerGroups.map((group, groupIndex) => {
                  const distance =
                    group.sellerId !== "unknown"
                      ? sellerDistances[String(group.sellerId)] ?? null
                      : null;
                  return (
                    <div key={group.sellerId ?? groupIndex}>
                      {(sellerGroups.length > 1 || group.storeName) && (
                        <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-dashed border-gray-200">
                          <Store size={12} className="text-orange-500 flex-shrink-0" />
                          <p className="text-[11px] font-semibold text-gray-700 truncate">
                            {group.storeName || `Seller ${groupIndex + 1}`}
                          </p>
                          {distance !== null && (
                            <span className="flex items-center gap-0.5 bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0">
                              <MapPin size={9} />
                              {distance} km
                            </span>
                          )}
                          <span className="ml-auto text-[10px] text-gray-400 flex-shrink-0">
                            {group.items.length} item
                            {group.items.length > 1 ? "s" : ""}
                          </span>
                        </div>
                      )}
                      <div className="space-y-3">
                        {group.items.map((item, index) => {
                          const productId =
                            typeof item.productId === "object"
                              ? item.productId.id
                              : item.productId;
                          const productSlug =
                            typeof item.productId === "object"
                              ? item.productId.slug
                              : item.product?.slug || null;
                          const originalPrice = item.price || 0;
                          const finalPrice = item.finalPrice || 0;
                          const hasSaving = originalPrice > finalPrice;
                          const savingAmount = hasSaving
                            ? (originalPrice - finalPrice) * item.quantity
                            : 0;
                          const discountPct = hasSaving
                            ? Math.round(
                                ((originalPrice - finalPrice) / originalPrice) * 100
                              )
                            : 0;
                          return (
                            <div
                              key={index}
                              className="flex gap-2.5 pb-3 border-b border-gray-100 last:border-0 last:pb-0"
                            >
                              <div className="flex-shrink-0 relative">
                                {item.image && productSlug ? (
                                  <Link
                                    href={`/productdetails/${productSlug}`}
                                    onClick={onClose}
                                  >
                                    <img
                                      src={item.image}
                                      alt={item.title}
                                      className="w-14 h-14 object-cover rounded-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                    />
                                  </Link>
                                ) : (
                                  <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-14 h-14 object-cover rounded-sm border border-gray-200"
                                  />
                                )}
                                {discountPct > 0 && (
                                  <span className="absolute -top-1.5 -left-1.5 bg-green-500 text-white text-[9px] font-bold px-1 py-0.5 rounded-sm leading-none">
                                    {discountPct}%
                                  </span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-gray-900 leading-snug">
                                  {item.title}
                                </p>
                                <p className="text-[10px] text-gray-400 mt-0.5">
                                  {item.unit}
                                </p>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className="text-sm font-bold text-gray-900">
                                    ₹{finalPrice.toLocaleString()}
                                  </span>
                                  {hasSaving && (
                                    <span className="text-[11px] text-gray-400 line-through">
                                      ₹{originalPrice.toLocaleString()}
                                    </span>
                                  )}
                                </div>
                                {hasSaving && (
                                  <p className="text-[10px] text-green-600 font-semibold mt-0.5">
                                    Save ₹{savingAmount.toLocaleString()}
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-col items-end justify-between flex-shrink-0">
                                <button
                                  onClick={() =>
                                    removeFromCart(productId, item.unit, item.sellerId)
                                  }
                                  className="w-5 h-5 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                  aria-label="Remove item"
                                >
                                  <Trash2 size={12} />
                                </button>
                                <div className="flex items-center border border-gray-200 rounded-sm overflow-hidden">
                                  <button
                                    onClick={() =>
                                      updateCartItem(productId, item.unit, "decrement", item.sellerId)
                                    }
                                    className="w-6 h-6 flex items-center justify-center hover:bg-gray-50 transition-colors"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus size={11} className="text-green-600" />
                                  </button>
                                  <span className="w-7 text-center text-xs font-semibold text-gray-900">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() =>
                                      updateCartItem(productId, item.unit, "increment", item.sellerId)
                                    }
                                    className="w-6 h-6 flex items-center justify-center hover:bg-gray-50 transition-colors"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus size={11} className="text-green-600" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {sellerGroups.length > 1 && (
                        <div className="mt-2 flex justify-between items-center pt-1.5 border-t border-dashed border-gray-200">
                          <span className="text-[11px] text-gray-500">Subtotal</span>
                          <span className="text-[11px] font-semibold text-gray-700">
                            ₹
                            {group.items
                              .reduce((sum, i) => sum + (i.finalPrice || 0) * i.quantity, 0)
                              .toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {totalSavings > 0 && (
                <div className="mx-4 mb-2 flex items-center gap-2 bg-green-50 border border-green-200 rounded-sm px-3 py-2">
                  <Tag size={12} className="text-green-600 flex-shrink-0" />
                  <p className="text-[11px] text-green-700 font-semibold">
                    You're saving{" "}
                    <span className="text-green-800">
                      ₹{totalSavings.toLocaleString()}
                    </span>{" "}
                    on this order!
                  </p>
                </div>
              )}
              {/* Bill Details */}
              <div className="px-4 py-3 bg-white border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-900 mb-2.5">
                  Bill Details
                </p>
                <div className="space-y-2">
                  <BillRow
                    label="Items total"
                    value={`₹${cart.totalAmount?.toLocaleString()}`}
                  />
                  <BillRow
                    label="Delivery charge"
                    value={
                      isFreeDelivery || deliveryCharge === 0
                        ? "FREE"
                        : `₹${deliveryCharge}`
                    }
                    valueClassName={
                      isFreeDelivery || deliveryCharge === 0
                        ? "text-green-600 font-semibold"
                        : undefined
                    }
                    info="Based on your distance from seller"
                  />
                  {platformFee > 0 && (
                    <BillRow
                      label="Platform fee"
                      value={`₹${platformFee}`}
                      info="One-time fee per order"
                    />
                  )}
                  {totalSavings > 0 && (
                    <BillRow
                      label="Total savings"
                      value={`-₹${totalSavings.toLocaleString()}`}
                      valueClassName="text-green-600 font-semibold"
                    />
                  )}
                </div>
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
                  <span className="text-xs font-bold text-gray-900">Grand Total</span>
                  <span className="text-sm font-bold text-gray-900">
                    ₹{grandTotal?.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="px-4 py-2.5 bg-orange-50 border-t border-orange-100">
                <p className="text-[11px] font-semibold text-gray-800 mb-0.5">
                  Cancellation Policy
                </p>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Orders cannot be cancelled once packed for delivery. In case
                  of unexpected delays, a refund will be provided, if applicable.
                </p>
              </div>
            </>
          )}
        </div>
        {hasItems && (
          <div className="flex-shrink-0 px-4 py-3.5 bg-white border-t border-gray-100">
            <button
              onClick={() => {
                onClose();
                if (!isAuth) {
                  setRedirectPath("/checkout");
                  setLoginOpen(true);
                } else {
                  onProceedToCheckout();
                }
              }}
              className="w-full bg-green-600 hover:bg-green-700 active:scale-[0.98] text-white py-3 rounded-sm font-semibold text-sm transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-between px-4"
            >
              <span className="flex items-baseline gap-1">
                <span className="text-sm font-bold">
                  ₹{grandTotal?.toLocaleString()}
                </span>
                <span className="text-[10px] font-normal opacity-75">TOTAL</span>
              </span>
              <span className="flex items-center gap-1 text-sm">
                {isAuth ? "Proceed to Checkout" : "Login to Proceed"}
                <ChevronRight size={16} />
              </span>
            </button>
          </div>
        )}
      </div>
      <style jsx>{`
        @keyframes slide-in {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in {
          animation: slide-in 0.28s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        @keyframes spin-slow {
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 2s linear infinite;
        }
      `}</style>
    </>
  );
};
const BillRow = ({ label, value, info, valueClassName }) => (
  <div className="flex justify-between items-center">
    <span className="text-[11px] text-gray-500 flex items-center gap-1">
      {label}
      {info && (
        <span
          className="text-[10px] text-gray-400 cursor-help underline decoration-dotted"
          title={info}
        >
          ⓘ
        </span>
      )}
    </span>
    <span className={`text-[11px] font-medium ${valueClassName || "text-gray-700"}`}>
      {value}
    </span>
  </div>
);
export default MiniCheckout;