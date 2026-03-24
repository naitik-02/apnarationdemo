"use client";
import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/cart";
import { Clock } from "lucide-react";

const Productcard = ({ product }) => {
  const { addToCart, updateCartItem, cart, loading } = useCart();
  const [adding, setAdding] = useState(false);



  const cartItem = useMemo(() => {
  const items = cart?.items || [];
  if (!items.length || !product?.id) return null;

  return items.find((item) => {
    let itemProductId =
      typeof item.productId === "object"
        ? item.productId.id.toString()
        : item.productId?.toString();

    return (
      itemProductId === product.id?.toString() &&
      item.unit === product.units[0]?.unit &&
      item.sellerId?.toString() === product.sellerId?.toString() // ✅ NEW
    );
  });
}, [cart?.items, product.id, product.units, product.sellerId]);



  const isInCart = !!cartItem;
  const cartQuantity = cartItem?.quantity || 0;
  const stock = product.stock ?? 1;
  const isSoldOut = stock === 0;
  const deliveryLabel = product.deliveryTime ?? "30 min";

  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    if (adding || loading || isSoldOut) return;
    setAdding(true);
    try {
      await addToCart({ product, unit: product.units[0].unit });
      setTimeout(() => setAdding(false), 500);
    } catch (err) {
      setAdding(false);
    }
  };


  return (
    <div className="group relative bg-white rounded-lg transition-all duration-300 border border-gray-200 hover:shadow-md overflow-hidden flex flex-col h-full">
      <Link
        href={`/productdetails/${product.slug}?shop=${product?.sellerId}`}
        className="block flex-shrink-0 relative"
      >
        <div className={`relative aspect-square overflow-hidden bg-white p-4 ${isSoldOut ? "opacity-50 grayscale" : ""}`}>
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
          />
          {!isSoldOut && product.units[0]?.discount > 0 && (
            <div className="absolute top-2 right-2 z-10">
              <span className="inline-flex items-center px-2 py-1 bg-red-500 text-white text-[10px] font-bold rounded-sm shadow-sm">
                {product.units[0].discount}% OFF
              </span>
            </div>
          )}
          {isSoldOut && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <span className="bg-gray-800/70 text-white text-[11px] font-bold px-3 py-1 rounded-sm tracking-wide">
                SOLD OUT
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-col flex-grow px-3 pb-3">
        <Link
          href={`/productdetails/${product.slug}?shop=${product?.sellerId}`}
          className="block mb-1"
        >
          <h3 className="text-[13px] font-semibold text-gray-800 leading-snug hover:text-green-700 transition-colors line-clamp-2 min-h-[38px] overflow-hidden">
            {product.title}
          </h3>
        </Link>

        <p className="text-[11px] font-medium text-gray-500 mb-1 uppercase tracking-tight">
          {product.units[0].unit}
        </p>

        <div className="flex items-center gap-1 mb-2">
          <Clock size={11} className="text-green-600 flex-shrink-0" />
          <span className="text-[11px] text-green-700 font-medium">{deliveryLabel}</span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-gray-50">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-900 leading-none">
              ₹{product.units[0].finalPrice}
            </span>
            {product.units[0].price !== product.units[0].finalPrice && (
              <span className="text-[10px] text-gray-400 line-through mt-1">
                ₹{product.units[0].price}
              </span>
            )}
          </div>

          <div className="flex-shrink-0">
            {isSoldOut ? (
              <button
                disabled
                className="px-3 py-1.5 rounded-md font-bold text-[11px] border-2 border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed"
              >
                Sold Out
              </button>
            ) : isInCart && !adding ? (
              <div className="flex items-center border-2 border-green-600 rounded-md overflow-hidden bg-white">
                <button
                  onClick={() =>
                    updateCartItem(product.id, product.units[0].unit, "decrement", product.sellerId)
                  }
                  className="w-8 h-8 flex items-center justify-center text-green-600 hover:bg-green-50 font-bold transition-colors"
                >
                  −
                </button>
                <span className="px-2 text-xs font-bold text-green-600 min-w-[1.5rem] text-center">
                  {loading ? ".." : cartQuantity}
                </span>
                <button
                  onClick={() =>
                    updateCartItem(product.id, product.units[0].unit, "increment" , product.sellerId)
                  }
                  className="w-8 h-8 flex items-center justify-center text-green-600 hover:bg-green-50 font-bold transition-colors"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                onClick={(e) => handleAddToCart(e, product)}
                className="px-5 py-1.5 rounded-md font-bold text-[11px] border-2 border-green-600 text-green-600 hover:bg-green-600 hover:text-white transition-all active:scale-95 disabled:opacity-50"
                disabled={adding || loading}
              >
                {adding ? "..." : "ADD"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Productcard;