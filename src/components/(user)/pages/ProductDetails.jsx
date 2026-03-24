"use client";
import React, { useState, useRef, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Share2,
  ShoppingCart,
  Plus,
  Minus,
  Shield,
  Truck,
} from "lucide-react";
import Relatedproducts from "@/components/(user)/Relatedproducts";
import { useCart } from "@/context/cart";
import Link from "next/link";
import Image from "next/image";
import { useRecentView } from "@/context/recentViewContext";

const ProductDetails = ({ seller, product, similarProducts }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedUnit, setSelectedUnit] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [unitValue, setUnitValue] = useState("");
  const [showFullDescription, setShowFullDescription] = useState(false);
  const { addToCart, cart, updateCartItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [updating, setUpdating] = useState(false);

  const { recentViews, addRecentView, fetchRecentViews, syncRecentViews } =
    useRecentView();

  useEffect(() => {
    fetchRecentViews();
  }, []);

  useEffect(() => {
    if (product?.id && seller?.id) {
      addRecentView(product, seller.id);
    }
  }, [product?.id, seller?.id]);

  const filteredRecentViews = recentViews.filter(
    (item) => item.id?.toString() !== product?.id?.toString(),
  );

  const stock = product?.stock ?? 0;
  const isSoldOut = stock === 0;
  const handleSelectUnit = (index, unit) => {
    setSelectedUnit(index);
    setUnitValue(unit);
  };

  useEffect(() => {
    if (product?.units?.length > 0) {
      setSelectedUnit(0);
      setUnitValue(product.units[0].unit);
    }
  }, [product]);

  const getCartItem = () => {
    if (!cart?.items || !product?.id || !product?.units) return null;
    const selectedUnitData = product.units[selectedUnit];
    const currentUnit = selectedUnitData?.unit;
    if (!currentUnit) return null;
    return cart.items.find((item) => {
      let itemProductId;
      if (typeof item.productId === "object" && item.productId.id) {
        itemProductId = item.productId.id.toString();
      } else {
        itemProductId = item.productId?.toString();
      }
      const currentProductId = product.id?.toString();
      return itemProductId === currentProductId && item.unit === currentUnit;
    });
  };

  const cartItem = getCartItem();
  const isInCart = !!cartItem;
  const cartQuantity = cartItem?.quantity || 0;

  const handleAddToCart = async (product) => {
    if (isSoldOut) return;
    const selectedUnitData = product.units[selectedUnit];
    const currentUnit = selectedUnitData?.unit;
    if (currentUnit) {
      setAdding(true);
      await addToCart({ product, unit: currentUnit });
      setAdding(false);
    }
  };

  const updateCartItemCall = (action) => {
    const selectedUnitData = product.units[selectedUnit];
    const currentUnit = selectedUnitData?.unit;
    if (currentUnit) {
      setUpdating(true);
      updateCartItem(product.id, currentUnit, action,product.sellerId).finally(() =>
        setUpdating(false),
      );
    }
  };

  const imageRef = useRef(null);
  const thumbnailRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleMouseMove = (e) => {
    if (!isZoomed || !imageRef.current || isMobile) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  };

  const nextSlide = () => {
    if (product?.images && activeIndex < product?.images?.length - 1)
      setActiveIndex((prev) => prev + 1);
  };

  const prevSlide = () => {
    if (product?.images && activeIndex > 0) setActiveIndex((prev) => prev - 1);
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(price);

  const scrollThumbnails = (direction) => {
    if (thumbnailRef.current) {
      const scrollAmount = isMobile ? 80 : 100;
      thumbnailRef.current.scrollLeft +=
        direction === "left" ? -scrollAmount : scrollAmount;
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: "FlashCart",
      text: "Check out this page on FlashCart!",
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error(error);
      }
    } else {
      alert(
        "Sharing not supported on this browser. Try copying the link instead.",
      );
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Product not found</p>
      </div>
    );
  }

  const units = product?.unitOptions || product?.units;
  const selectedUnitData = units?.[selectedUnit];
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1px_1fr] gap-0 lg:h-[580px]">
          <div className="flex flex-col gap-4 h-full lg:pr-8">
            <div
              className="relative group w-full overflow-hidden rounded-sm bg-gray-50 border border-gray-100"
              onMouseEnter={() => !isMobile && setIsZoomed(true)}
              onMouseLeave={() => !isMobile && setIsZoomed(false)}
              onMouseMove={handleMouseMove}
              ref={imageRef}
            >
              <div className="relative w-full h-[300px] md:h-[420px]">
                <Image
                  src={product?.images?.[activeIndex] || "/placeholder.png"}
                  alt={`Product image ${activeIndex + 1}`}
                  fill
                  className={`object-contain p-6 transition-all duration-500 ease-out ${
                    isZoomed && !isMobile ? "scale-125" : "scale-100"
                  }`}
                  style={
                    isZoomed && !isMobile
                      ? {
                          transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                        }
                      : {}
                  }
                  sizes="(max-width:768px) 100vw, 50vw"
                  priority
                />
              </div>

              <button
                onClick={prevSlide}
                disabled={activeIndex === 0}
                className={`absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 lg:opacity-0 lg:group-hover:opacity-100 ${
                  activeIndex === 0
                    ? "hidden"
                    : "bg-black/30 hover:bg-black/50 text-white"
                }`}
              >
                <ChevronLeft size={16} />
              </button>

              <button
                onClick={nextSlide}
                disabled={activeIndex === product?.images?.length - 1}
                className={`absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 lg:opacity-0 lg:group-hover:opacity-100 ${
                  activeIndex === product?.images?.length - 1
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-black/30 hover:bg-black/50 text-white"
                }`}
              >
                <ChevronRight size={16} />
              </button>

              {isZoomed && !isMobile && (
                <div className="absolute top-3 right-3 bg-black/60 text-white px-2.5 py-1 rounded-full text-xs font-medium">
                  Zoom Active
                </div>
              )}
              {isMobile && product?.images && (
                <div className="absolute bottom-3 right-3 bg-black/60 text-white px-2 py-1 rounded-full text-xs font-medium">
                  {activeIndex + 1} / {product?.images?.length}
                </div>
              )}
            </div>

            <div className="relative">
              {activeIndex > 0 && (
                <button
                  onClick={() => {
                    prevSlide();
                    scrollThumbnails("left");
                  }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md p-1.5 rounded-full hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
              )}
              <div
                ref={thumbnailRef}
                className="flex gap-2 items-center px-7 py-1 overflow-x-auto scroll-smooth"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {product?.images?.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveIndex(index)}
                    className={`relative flex-shrink-0 w-16 h-16 rounded-sm overflow-hidden transition-all duration-200 ${
                      activeIndex === index
                        ? "ring-2 ring-orange-400 ring-offset-1 scale-105"
                        : "ring-1 ring-gray-200 hover:ring-gray-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
              {activeIndex < product?.images?.length - 1 && (
                <button
                  onClick={() => {
                    nextSlide();
                    scrollThumbnails("right");
                  }}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md p-1.5 rounded-full hover:bg-gray-50 transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="hidden lg:block w-px bg-gray-200 self-stretch mx-2" />

          <div
            className="lg:h-full lg:overflow-y-auto lg:pl-8 mt-6 lg:mt-0 [&::-webkit-scrollbar]:hidden"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <div className="space-y-3.5">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  {(product?.category?.name || product?.category) && (
                    <Link
                      href={`/category/${product.category.slug}`}
                      className="bg-orange-50 text-orange-600 text-xs font-semibold"
                    >
                      {product?.category?.name || product?.category}
                    </Link>
                  )}
                  {seller?.storeName && (
                    <Link
                      href={`/category/${seller?.storeName}`}
                      className="text-xs text-gray-400"
                    >
                      {seller?.storeName?.charAt(0).toUpperCase() +
                        seller?.storeName?.slice(1)}
                    </Link>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
                  {product?.title}
                </h1>
                {product?.type && (
                  <p className="text-sm text-gray-500 mt-0.5">
                    {product?.type}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Select Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {units?.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleSelectUnit(index, option.unit)}
                      className={`relative flex flex-col items-center px-3.5 py-2 min-w-[76px] rounded-sm border transition-all duration-200 ${
                        selectedUnit === index
                          ? "border-green-500 bg-green-500 text-white shadow-md"
                          : "border-gray-200 bg-white text-gray-700 hover:border-green-300 hover:bg-green-50"
                      }`}
                    >
                      <span
                        className={`text-xs font-bold leading-tight ${selectedUnit === index ? "text-white" : "text-gray-900"}`}
                      >
                        {option?.unit}
                      </span>
                      <span
                        className={`text-[11px] font-semibold mt-0.5 ${selectedUnit === index ? "text-green-100" : "text-green-600"}`}
                      >
                        {formatPrice(option?.finalPrice)}
                      </span>
                      {option?.price > 0 && (
                        <span
                          className={`text-[9px] line-through mt-0 ${selectedUnit === index ? "text-green-200" : "text-gray-400"}`}
                        >
                          {formatPrice(option.price)}
                        </span>
                      )}
                      {option?.discount > 0 && (
                        <div className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[8px] font-bold px-1 py-px rounded-full leading-tight">
                          {option.discount}%
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-bold text-green-600">
                    {selectedUnitData &&
                      formatPrice(
                        selectedUnitData.finalPrice *
                          (isInCart ? cartQuantity : quantity),
                      )}
                  </span>
                  {isInCart && (
                    <span className="text-sm text-gray-500">
                      · {cartQuantity} {cartQuantity === 1 ? "item" : "items"}{" "}
                      in cart
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 ">
                  {isSoldOut ? (
                    <button
                      disabled
                      className="flex-1 min-w-[140px] bg-gray-100 text-gray-400 py-3 px-5 rounded-sm font-semibold text-sm cursor-not-allowed flex items-center justify-center gap-2 border-2 border-gray-200"
                    >
                      Sold Out
                    </button>
                  ) : !isInCart ? (
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!unitValue}
                      className="flex-1 min-w-[140px] bg-gradient-to-r from-orange-500 to-green-600 hover:from-orange-600 hover:to-green-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-3 px-5 rounded-sm font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.98]"
                    >
                      <ShoppingCart size={16} />
                      {adding ? "Adding..." : "Add to Cart"}
                    </button>
                  ) : (
                    <div className="flex items-center border-2 border-green-500 rounded-sm overflow-hidden shadow-sm bg-white">
                      <button
                        onClick={() => updateCartItemCall("decrement")}
                        className="px-3 py-2.5 hover:bg-gray-50 transition-colors"
                      >
                        <Minus size={15} className="text-green-600" />
                      </button>
                      <span className="px-4 py-2.5 font-semibold text-green-600 min-w-[2.5rem] text-center text-sm">
                        {updating ? "..." : cartQuantity}
                      </span>
                      <button
                        onClick={() => updateCartItemCall("increment")}
                        className="px-3 py-2.5 hover:bg-gray-50 transition-colors"
                      >
                        <Plus size={15} className="text-green-600" />
                      </button>
                    </div>
                  )}

                  <Link
                    href="/checkout"
                    passHref
                    className="flex-1 min-w-[120px]"
                  >
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-5 rounded-sm font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.98]">
                      <ShoppingCart size={16} />
                      Checkout
                    </button>
                  </Link>

                  <button
                    onClick={handleShare}
                    className="p-3 rounded-sm border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 active:bg-gray-100"
                  >
                    <Share2 size={16} className="text-gray-600" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 py-2.5 border-y border-gray-100">
                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                  <Shield size={14} className="text-green-600 flex-shrink-0" />
                  <span>Quality Assured</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                  <Truck size={14} className="text-orange-500 flex-shrink-0" />
                  <span>Fast Delivery</span>
                </div>
              </div>

              {product?.features && (
                <div>
                  <p className="text-sm font-semibold text-gray-900 mb-1.5">
                    Key Features
                  </p>
                  <div
                    className="text-sm text-gray-600 leading-relaxed [&_ul]:space-y-1 [&_li]:flex [&_li]:gap-1.5"
                    dangerouslySetInnerHTML={{ __html: product.features }}
                  />
                </div>
              )}

              {product?.description && (
                <div className="overflow-hidden w-full">
                  <p className="text-sm font-semibold text-gray-900 mb-1.5">
                    Product Description
                  </p>

                  <div className="relative">
                    <div
                      className={`text-sm text-gray-600 leading-relaxed transition-all duration-300 overflow-hidden
          [&_p]:mb-2 [&_p]:block
          [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:space-y-1 [&_ul]:mb-2
          [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:mb-2
          [&_strong]:font-semibold [&_strong]:text-gray-800
          ${showFullDescription ? "max-h-[2000px]" : "max-h-40"}
        `}
                      dangerouslySetInnerHTML={{
                        __html: product?.description?.replace(/&nbsp;/g, " "),
                      }}
                    />

                    {!showFullDescription && (
                      <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white to-transparent pointer-events-none" />
                    )}
                  </div>

                  <button
                    onClick={() => setShowFullDescription(!showFullDescription)}
                    className="mt-2 text-orange-600 hover:text-orange-700 font-medium text-xs flex items-center gap-1 transition-colors"
                  >
                    {showFullDescription ? "View Less" : "View More"}
                    <ChevronRight
                      size={13}
                      className={`transform transition-transform duration-200 ${
                        showFullDescription ? "-rotate-90" : "rotate-90"
                      }`}
                    />
                  </button>
                </div>
              )}

              {(product?.shelfLife ||
                product?.countryOfOrigin ||
                product?.fssaiLicense) && (
                <div className="bg-gray-50 border border-gray-100 rounded-sm p-3.5 space-y-2">
                  {product?.shelfLife && (
                    <InfoRow label="Shelf Life" value={product.shelfLife} />
                  )}
                  {product?.countryOfOrigin && (
                    <InfoRow
                      label="Country of Origin"
                      value={product.countryOfOrigin}
                    />
                  )}
                  {product?.fssaiLicense && (
                    <InfoRow
                      label="FSSAI License"
                      value={product.fssaiLicense}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            More Like this{" "}
          </h1>

          <Relatedproducts products={similarProducts} />
        </div>
        {filteredRecentViews.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
              Recently View
            </h1>

            <Relatedproducts products={filteredRecentViews} />
          </div>
        )}
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }) => (
  <div className="flex justify-between items-start gap-4">
    <span className="text-xs text-gray-500 flex-shrink-0">{label}</span>
    <span className="text-xs font-medium text-gray-800 text-right break-all">
      {value}
    </span>
  </div>
);

export default ProductDetails;
