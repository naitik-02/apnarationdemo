"use client";

import React from "react";
import { ShoppingCart, ChevronRight } from "lucide-react";
import { useCart } from "@/context/cart";
import { useSettingContext } from "@/context/setting";

const BottomCartBar = ({ onOpenCart }) => {
  const { cart } = useCart();
  const { setting } = useSettingContext();

  const hasItems = cart?.items?.length > 0;
  if (!hasItems) return null;

  const platformFee = setting?.platform_fee || 0;

  const calculateDelivery = () => {
    if (!setting || !cart || !cart.items || cart.items.length === 0) return 0;
    if (cart.totalAmount >= (setting.free_delivery_threshold || Infinity)) return 0;
    return setting.default_delivery_charge || 0;
  };

  const deliveryCharge = calculateDelivery();
  const grandTotal = (cart?.totalAmount || 0) + deliveryCharge + platformFee;
  const totalItems = cart.items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-3 pointer-events-none">
      <button
        onClick={onOpenCart}
        className="pointer-events-auto w-full bg-green-600 hover:bg-green-700 active:scale-[0.98] text-white rounded-sm shadow-xl flex items-center justify-between px-4 py-3 transition-all duration-200"
      >
        {/* Left: item count badge + label */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <ShoppingCart size={18} />
            <span className="absolute -top-2 -right-2 bg-white text-green-700 text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
              {totalItems}
            </span>
          </div>
          <div className="flex flex-col items-start leading-none">
            <span className="text-xs font-bold">
              {totalItems} item{totalItems > 1 ? "s" : ""}
            </span>
            <span className="text-[10px] opacity-75 mt-0.5">View Cart</span>
          </div>
        </div>

        {/* Right: total + arrow */}
        <div className="flex items-center gap-1.5">
          <div className="flex flex-col items-end leading-none">
            <span className="text-sm font-bold">₹{grandTotal?.toLocaleString()}</span>
            <span className="text-[10px] opacity-75 mt-0.5">TOTAL</span>
          </div>
          <ChevronRight size={16} className="opacity-80" />
        </div>
      </button>
    </div>
  );
};

export default BottomCartBar;