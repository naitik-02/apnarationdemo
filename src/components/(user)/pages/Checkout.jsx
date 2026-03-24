"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  Minus,
  Plus,
  Trash2,
  Loader2,
  MapPin,
  ShoppingCart,
  LogIn,
  Store,
  Tag,
} from "lucide-react";
import CartAddress from "@/components/(user)/CartAddress";
import Payment from "@/components/(user)/Payment";
import { usePaymentSettingsContext } from "@/context/storePayment";
import { useCart } from "@/context/cart";
import { useAddressContext } from "@/context/address";
import { useOrder } from "@/context/order";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUser } from "@/context/user";
import Loading from "@/components/loading";
import { useUI } from "@/context/uiContext";
import { useSettingContext } from "@/context/setting";

// ─── Group items by sellerId ───────────────────────────────────────────────
const groupBySeller = (items = [], storeNameMap = {}) => {
  const groups = {};
  for (const item of items) {
    const key = item.sellerId != null ? String(item.sellerId) : "unknown";
    if (!groups[key]) {
      const storeName =
        item.seller?.storeName || item.storeName || storeNameMap[key] || null;
      groups[key] = { sellerId: key, storeName, items: [] };
    }
    groups[key].items.push(item);
  }
  return Object.values(groups);
};

// ✅ Reusable: get delivery charge for a given distance + setting
// If distance > all slabs → use last slab's price (highest charge)
// If distance < all slabs or no slabs → use default_delivery_charge
const getDeliveryChargeForDistance = (dist, setting) => {
  if (!setting) return 0;
  const slabs = setting.distance_slabs;
  if (!slabs?.length || dist === null) return setting.default_delivery_charge || 0;

  // Exact slab match
  const matched = slabs.find((s) => dist >= s.min_km && dist <= s.max_km);
  if (matched) return matched.price;

  // ✅ Distance is beyond all slabs → use last slab (highest distance range)
  const sortedSlabs = [...slabs].sort((a, b) => b.max_km - a.max_km);
  if (dist > sortedSlabs[0].max_km) return sortedSlabs[0].price;

  // Distance is below all slabs → default
  return setting.default_delivery_charge || 0;
};

const Checkout = () => {
  const { paymentSettings, fetchPaymentSettings } = usePaymentSettingsContext();
  const { setting } = useSettingContext();
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [selectedSeller, setSelectedSeller] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [sellerDistances, setSellerDistances] = useState({});

  const { isAuth, userLoading } = useUser();
  const { setLoginOpen, fetchSellerDistances } = useUI();

  const router = useRouter();
  const { addresses, addAddress, updateAddress, fetchAddresses } = useAddressContext();
  const { placeOrder } = useOrder();
  const { cart, updateCartItem, removeFromCart, initialized } = useCart();

  // ─── Persistent storeName cache ────────────────────────────────────────────
  const storeNameCache = useRef({});

  useEffect(() => {
    if (cart?.sellerGroups?.length) {
      cart.sellerGroups.forEach((g) => {
        if (g.sellerId && g.storeName)
          storeNameCache.current[String(g.sellerId)] = g.storeName;
      });
    }
    if (cart?.items?.length) {
      cart.items.forEach((item) => {
        const key = item.sellerId != null ? String(item.sellerId) : null;
        if (key) {
          const name = item.seller?.storeName || item.storeName || null;
          if (name && !storeNameCache.current[key])
            storeNameCache.current[key] = name;
        }
      });
    }
  }, [cart?.sellerGroups, cart?.items]);

  // ─── sellerGroups ──────────────────────────────────────────────────────────
  const sellerGroups = useMemo(() => {
    if (!cart?.items?.length) return [];
    if (cart?.sellerGroups?.length) {
      return cart.sellerGroups.map((g) => ({
        ...g,
        storeName: g.storeName || storeNameCache.current[String(g.sellerId)] || null,
      }));
    }
    return groupBySeller(cart.items, storeNameCache.current);
  }, [cart?.sellerGroups, cart?.items]);

  // ─── checkedSellers ────────────────────────────────────────────────────────
  const sellerGroupKey = sellerGroups.map((g) => g.sellerId || "default").join(",");
  const [checkedSellers, setCheckedSellers] = useState({});

  useEffect(() => {
    if (!sellerGroups.length) return;
    setCheckedSellers((prev) => {
      const next = { ...prev };
      sellerGroups.forEach((g) => {
        const key = g.sellerId || "default";
        if (next[key] === undefined) next[key] = true;
      });
      return next;
    });
  }, [sellerGroupKey]);

  // ─── Distance fetch ────────────────────────────────────────────────────────
  const sellerIdKey = useMemo(
    () => cart?.items?.map((i) => i.sellerId).filter(Boolean).join(",") ?? "",
    [cart?.items]
  );

  useEffect(() => {
    if (!initialized || !sellerIdKey || !cart?.items?.length) {
      if (!sellerIdKey) setSellerDistances({});
      return;
    }
    let cancelled = false;
    fetchSellerDistances(cart.items).then((distances) => {
      if (!cancelled) setSellerDistances(distances || {});
    });
    return () => { cancelled = true; };
  }, [initialized, sellerIdKey]);

  useEffect(() => {
    if (isAuth) fetchPaymentSettings();
  }, [isAuth]);

  useEffect(() => {
    const init = async () => {
      if (isAuth) await fetchAddresses();
      setInitialLoading(false);
    };
    if (!userLoading) init();
  }, [isAuth, userLoading]);

  useEffect(() => {
    if (addresses?.length > 0)
      setSelectedAddress(addresses.find((a) => a.isDefault) || addresses[0]);
  }, [addresses]);

  // ─── Active items ──────────────────────────────────────────────────────────
  const activeItems = sellerGroups
    .filter((g) => checkedSellers[g.sellerId || "default"] !== false)
    .flatMap((g) => g.items);

  const toggleSeller = (sellerId) =>
    setCheckedSellers((prev) => ({ ...prev, [sellerId]: !prev[sellerId] }));

  const activeSubtotal = activeItems.reduce(
    (sum, item) => sum + (item.finalPrice || 0) * item.quantity,
    0
  );

  // ─── Effective distance (max among active sellers) ─────────────────────────
  const effectiveDistance = useMemo(() => {
    const activeSellerIds = sellerGroups
      .filter((g) => checkedSellers[g.sellerId || "default"] !== false)
      .map((g) => String(g.sellerId))
      .filter((id) => id !== "default" && id !== "unknown");

    if (!activeSellerIds.length) return null;
    const distances = activeSellerIds
      .map((id) => sellerDistances[id])
      .filter((d) => d !== null && d !== undefined);
    return distances.length ? Math.max(...distances) : null;
  }, [sellerDistances, sellerGroups, checkedSellers]);

  // ─── Delivery charge using shared helper ───────────────────────────────────
  const isFreeDelivery =
    activeItems.length > 0 &&
    activeSubtotal >= (setting?.free_delivery_threshold || Infinity);

  const deliveryCharge = (() => {
    if (!setting || activeItems.length === 0) return 0;
    if (isFreeDelivery) return 0;
    return getDeliveryChargeForDistance(effectiveDistance, setting);
  })();

  const platformFee = setting?.platform_fee || 0;
  const finalTotal = activeSubtotal + deliveryCharge + platformFee;

  const totalSavings =
    activeItems.reduce((acc, item) => {
      const original = item.price || 0;
      const final = item.finalPrice || 0;
      if (original > final) acc += (original - final) * item.quantity;
      return acc;
    }, 0) || 0;

  // ─── Place order ───────────────────────────────────────────────────────────
  const handleCheckout = async () => {
    if (!isAuth) { setLoginOpen(true); return; }
    if (!selectedAddress) { alert("Please add a delivery address"); return; }
    if (activeItems.length === 0) { alert("Please select at least one seller"); return; }

    const checkedGroups = sellerGroups.filter(
      (g) => checkedSellers[g.sellerId || "default"] !== false
    );

    const sellersPayload = checkedGroups.map((group) => {
      const groupSubtotal = group.items.reduce(
        (sum, i) => sum + (i.finalPrice || 0) * i.quantity,
        0
      );

      let groupDelivery = 0;
      if (setting && groupSubtotal < (setting.free_delivery_threshold || Infinity)) {
        const sellerDist = sellerDistances[String(group.sellerId)] ?? null;
        // ✅ Same helper — last slab fallback for out-of-range distances
        groupDelivery = getDeliveryChargeForDistance(sellerDist, setting);
      }

      return {
        sellerId: group.sellerId,
        finalTotal: groupSubtotal + groupDelivery + platformFee,
        deliveryCharge: groupDelivery,
      };
    });

    setIsPlacingOrder(true);
    try {
      await placeOrder(selectedAddress.id, paymentMethod, sellersPayload);
      router.push("/orderSuccess");
    } catch (error) {
      console.error("Failed to place order:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const canPlaceOrder = isAuth && selectedAddress && activeItems.length > 0;

  if (userLoading || initialLoading || !initialized) return <Loading />;

  return (
    <div className="min-h-screen mb-6 mt-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Checkout</h1>
          <p className="text-xs text-gray-600">Review your order and complete your purchase</p>
        </div>

        {(!cart?.items || cart?.items?.length === 0) && (
          <div className="bg-white rounded-sm border border-gray-200 p-8 sm:p-12 text-center">
            <ShoppingCart size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No items in cart yet</h2>
            <p className="text-gray-600 mb-6">Add some items to your cart to proceed with checkout</p>
            <Link href="/" className="inline-block bg-orange-600 text-white px-6 py-3 rounded-sm font-semibold hover:bg-orange-700 transition-colors">
              Continue Shopping
            </Link>
          </div>
        )}

        {cart?.items && cart?.items?.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* ── Left column ───────────────────────────────────────── */}
            <div className="lg:col-span-7 space-y-6 order-1">
              <div className="bg-white rounded-sm border border-gray-200 overflow-hidden">
                <div className="px-2 sm:px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                    Order Items ({cart?.items?.length})
                  </h2>
                  {activeItems.length < (cart?.items?.length || 0) && (
                    <span className="text-xs text-orange-600 font-medium bg-orange-50 px-2 py-0.5 rounded-sm">
                      {activeItems.length} selected
                    </span>
                  )}
                </div>

                <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                  {sellerGroups.map((group, groupIndex) => {
                    const sellerKey = group.sellerId || "default";
                    const isChecked = checkedSellers[sellerKey] !== false;
                    const sellerDistance =
                      sellerKey !== "default" && sellerKey !== "unknown"
                        ? sellerDistances[String(sellerKey)] ?? null
                        : null;

                    const displayName =
                      group.storeName ||
                      storeNameCache.current[sellerKey] ||
                      (sellerGroups.length > 1 ? `Seller ${groupIndex + 1}` : "Items");

                    return (
                      <div
                        key={sellerKey}
                        className={`p-3 sm:p-4 transition-opacity duration-200 ${!isChecked ? "opacity-50" : ""}`}
                      >
                        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-dashed border-gray-200">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSeller(sellerKey)}
                            className="w-4 h-4 rounded accent-green-600 cursor-pointer flex-shrink-0"
                          />
                          <Store size={13} className="text-orange-500 flex-shrink-0" />
                          <p className="text-xs font-semibold text-gray-700 truncate">{displayName}</p>

                          {sellerDistance !== null && (
                            <span className="flex items-center gap-0.5 bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0">
                              <MapPin size={9} />
                              {sellerDistance} km away
                            </span>
                          )}

                          <span className="ml-auto text-[11px] text-gray-400 flex-shrink-0">
                            {group.items.length} item{group.items.length > 1 ? "s" : ""}
                          </span>
                        </div>

                        <div className="divide-y divide-gray-100">
                          {group.items.map((item, index) => {
                            const productId =
                              typeof item.productId === "object" ? item.productId.id : item.productId;
                            const productSlug =
                              typeof item.productId === "object"
                                ? item.productId.slug
                                : item.product?.slug || null;

                            const originalPrice = item.price || 0;
                            const finalPrice = item.finalPrice || 0;
                            const hasSaving = originalPrice > finalPrice;
                            const discountPct = hasSaving
                              ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
                              : 0;

                            return (
                              <div key={index} className="flex items-center gap-3 py-3 hover:bg-gray-50 transition-colors">
                                <div className="flex-shrink-0 relative">
                                  {item?.image && productSlug ? (
                                    <Link href={`/productdetails/${productSlug}`} passHref>
                                      <img src={item.image} alt={item.title || "Product"} className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow" />
                                    </Link>
                                  ) : (
                                    <img src={item.image} alt={item.title || "Product"} className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-sm border border-gray-200" />
                                  )}
                                  {discountPct > 0 && (
                                    <span className="absolute -top-1.5 -left-1.5 bg-green-500 text-white text-[9px] font-bold px-1 py-0.5 rounded-sm leading-none">
                                      {discountPct}%
                                    </span>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <h3 className="text-sm font-medium text-gray-900 truncate">{item.title}</h3>
                                  <p className="text-xs text-gray-500 mt-0.5">{item.unit}</p>
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <p className="text-base font-semibold text-orange-600">₹{finalPrice.toLocaleString()}</p>
                                    {hasSaving && (
                                      <span className="text-xs text-gray-400 line-through">₹{originalPrice.toLocaleString()}</span>
                                    )}
                                  </div>
                                  {hasSaving && (
                                    <p className="text-[10px] text-green-600 font-semibold mt-0.5">
                                      Save ₹{((originalPrice - finalPrice) * item.quantity).toLocaleString()}
                                    </p>
                                  )}
                                </div>

                                <div className="flex flex-col items-end gap-2">
                                  <div className="flex items-center border border-gray-300 rounded-sm">
                                    <button type="button" onClick={(e) => { e.preventDefault(); updateCartItem(productId, item.unit, "decrement", item.sellerId); }} className="cursor-pointer p-1.5 hover:bg-gray-100 transition-colors rounded-l-lg">
                                      <Minus size={14} className="text-gray-600" />
                                    </button>
                                    <span className="px-2.5 py-1 text-sm text-center min-w-[40px] font-medium">{item.quantity}</span>
                                    <button type="button" onClick={(e) => { e.preventDefault(); updateCartItem(productId, item.unit, "increment", item.sellerId); }} className="cursor-pointer p-1.5 hover:bg-gray-100 transition-colors rounded-r-lg">
                                      <Plus size={14} className="text-gray-600" />
                                    </button>
                                  </div>
                                  <button type="button" onClick={() => removeFromCart(productId, item.unit, item.sellerId)} className="cursor-pointer p-1.5 text-red-500 hover:bg-red-50 rounded-sm transition-colors">
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {sellerGroups.length > 1 && (
                          <div className="mt-2 flex justify-between items-center pt-2 border-t border-dashed border-gray-200">
                            <span className="text-xs text-gray-500">{displayName} subtotal</span>
                            <span className="text-xs font-semibold text-gray-700">
                              ₹{group.items.reduce((sum, i) => sum + (i.finalPrice || 0) * i.quantity, 0).toLocaleString()}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {totalSavings > 0 && (
                  <div className="mx-3 mb-3 flex items-center gap-2 bg-green-50 border border-green-200 rounded-sm px-3 py-2">
                    <Tag size={13} className="text-green-600 flex-shrink-0" />
                    <p className="text-xs text-green-700 font-semibold">
                      You're saving <span className="text-green-800">₹{totalSavings.toLocaleString()}</span> on this order!
                    </p>
                  </div>
                )}
              </div>

              {isAuth && (
                <div className="bg-white rounded-sm border border-gray-200 overflow-hidden">
                  <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                      Delivery Address <span className="text-red-500">*</span>
                    </h2>
                  </div>
                  <div className="p-4 sm:p-6">
                    {!addresses || addresses.length === 0 ? (
                      <div className="text-center py-8">
                        <MapPin size={48} className="mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No delivery address found</h3>
                        <p className="text-gray-600 mb-4">Please add a delivery address to continue</p>
                        <CartAddress addresses={addresses} addAddress={addAddress} updateAddress={updateAddress} selectedAddress={selectedAddress} setSelectedAddress={setSelectedAddress} />
                      </div>
                    ) : (
                      <CartAddress addresses={addresses} addAddress={addAddress} updateAddress={updateAddress} selectedAddress={selectedAddress} setSelectedAddress={setSelectedAddress} />
                    )}
                  </div>
                </div>
              )}

              {isAuth && (
                <div className="bg-white rounded-sm border border-gray-200 overflow-hidden">
                  <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Payment Method</h2>
                  </div>
                  <Payment paymentSettings={paymentSettings} setPaymentMethod={setPaymentMethod} paymentMethod={paymentMethod} />
                </div>
              )}
            </div>

            {/* ── Right column ──────────────────────────────────────── */}
            <div className="lg:col-span-5 space-y-6 order-2">
              <div className="bg-white rounded-sm border border-gray-200 sticky top-4">
                <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Order Summary</h2>
                </div>

                <div className="p-4 sm:p-6">
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium text-gray-900">₹{activeSubtotal.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 flex items-center gap-1">
                        Delivery charges
                        {effectiveDistance !== null && !isFreeDelivery && (
                          <span className="text-[10px] text-gray-400">({effectiveDistance} km)</span>
                        )}
                      </span>
                      <span className="font-medium">
                        {isFreeDelivery || deliveryCharge === 0 ? (
                          <span className="text-green-600 font-semibold">FREE</span>
                        ) : (
                          <span className="text-gray-900">₹{deliveryCharge}</span>
                        )}
                      </span>
                    </div>

                    {platformFee > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Platform fee</span>
                        <span className="font-medium text-gray-900">₹{platformFee}</span>
                      </div>
                    )}

                    {totalSavings > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total savings</span>
                        <span className="font-medium text-green-600">−₹{totalSavings.toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-200 pt-4 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-base font-semibold text-gray-900">Total Amount</span>
                      <span className="text-2xl font-bold text-orange-600">₹{finalTotal?.toLocaleString()}</span>
                    </div>
                  </div>

                  {!isAuth ? (
                    <div className="space-y-3">
                      <div className="bg-blue-50 border border-blue-200 rounded-sm p-4">
                        <div className="flex items-center">
                          <LogIn size={20} className="text-blue-600 mr-3" />
                          <div>
                            <p className="text-blue-800 font-medium text-sm">Login Required</p>
                            <p className="text-blue-600 text-xs mt-1">Please login to place your order</p>
                          </div>
                        </div>
                      </div>
                      <button onClick={() => setLoginOpen(true)} className="w-full bg-blue-600 text-white py-3 px-4 rounded-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center shadow-md hover:shadow-lg">
                        <LogIn size={20} className="mr-2" /> Login to Place Order
                      </button>
                    </div>
                  ) : canPlaceOrder ? (
                    <button
                      disabled={isPlacingOrder}
                      onClick={handleCheckout}
                      className="cursor-pointer w-full bg-gradient-to-r from-orange-600 to-green-600 text-white py-3.5 px-4 rounded-sm font-semibold hover:from-orange-700 hover:to-green-700 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center shadow-lg hover:shadow-xl"
                    >
                      {isPlacingOrder ? (
                        <><Loader2 size={20} className="animate-spin mr-2" />Placing Order...</>
                      ) : "Place Order"}
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="bg-yellow-50 border border-yellow-200 rounded-sm p-3">
                        <p className="text-yellow-800 text-sm font-medium mb-2">Complete these steps to place order:</p>
                        <ul className="text-yellow-700 text-xs space-y-1.5">
                          {!selectedSeller && (
                            <li className="flex items-center">
                              <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-2" /> Select a nearby shop
                            </li>
                          )}
                          {!selectedAddress && (
                            <li className="flex items-center">
                              <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-2" /> Add a delivery address
                            </li>
                          )}
                          {activeItems.length === 0 && (
                            <li className="flex items-center">
                              <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-2" /> Select at least one seller
                            </li>
                          )}
                        </ul>
                      </div>
                      <button disabled className="w-full bg-gray-300 text-gray-500 py-3 px-4 rounded-sm font-semibold cursor-not-allowed">
                        Complete Requirements First
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-gray-500 text-center mt-4 leading-relaxed">
                    By placing your order, you agree to our{" "}
                    <span className="text-gray-700 font-medium">Terms &amp; Conditions</span>{" "}
                    and <span className="text-gray-700 font-medium">Privacy Policy</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;