"use client ";
import React, { useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

const CategorySlider = ({ categories, selectedCategory, onCategorySelect }) => {
  const sliderRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const autoSlideRef = useRef(null);

  const checkScrollButtons = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    checkScrollButtons();
    const slider = sliderRef.current;
    if (slider) {
      slider.addEventListener("scroll", checkScrollButtons);
      return () => slider.removeEventListener("scroll", checkScrollButtons);
    }
  }, []);

  const startAutoSlide = () => {
    clearInterval(autoSlideRef.current);
    autoSlideRef.current = setInterval(() => {
      if (!sliderRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      const atEnd = scrollLeft >= scrollWidth - clientWidth - 1;
      sliderRef.current.scrollTo({
        left: atEnd ? 0 : scrollLeft + 116,
        behavior: "smooth",
      });
    }, 3000);
  };

  useEffect(() => {
    startAutoSlide();
    return () => clearInterval(autoSlideRef.current);
  }, []);

  const scroll = (direction) => {
    if (sliderRef.current) {
      const scrollAmount = 300;
      const newScrollLeft =
        direction === "left"
          ? sliderRef.current.scrollLeft - scrollAmount
          : sliderRef.current.scrollLeft + scrollAmount;
      sliderRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
      startAutoSlide();
    }
  };

  return (
    <div className="relative w-full rounded-xl">
      <button
        onClick={() => scroll("left")}
        className={`absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-50 transition-all duration-200 ${
          !canScrollLeft ? "opacity-0 cursor-not-allowed" : "hover:scale-110"
        }`}
        disabled={!canScrollLeft}
      >
        <ChevronLeft className="w-5 h-5 text-gray-600" />
      </button>

      <div
        ref={sliderRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pt-2 pb-4"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        onMouseEnter={() => clearInterval(autoSlideRef.current)}
        onMouseLeave={startAutoSlide}
      >
        <div
          onClick={() => onCategorySelect("all")}
          className="group cursor-pointer flex-shrink-0 w-[100px]"
        >
          <div
            className={`flex flex-col items-center text-center p-2 bg-white rounded-sm border hover:shadow-md transition-all duration-300 hover:-translate-y-1 ${
              selectedCategory === "all"
                ? "border-orange-300 shadow-sm"
                : "border-gray-100 hover:border-orange-200"
            }`}
          >
            <div className="w-full aspect-square mb-2 overflow-hidden rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0">
              <Image
                src={"/all.png"}
                alt={"Category Image"}
                width={100}
                height={100}
                className="w-full h-full object-cover transform transition-all duration-500 group-hover:scale-110"
              />
            </div>
            <div className="h-8 sm:h-9 flex items-center justify-center w-full">
              <h4
                className={`text-[13px] font-semibold leading-tight text-center transition-colors duration-300 ${
                  selectedCategory === "all"
                    ? "text-orange-600"
                    : "text-gray-800 group-hover:text-orange-600"
                }`}
              >
                All
              </h4>
            </div>
          </div>
        </div>
        {categories.map((category, index) => (
          <div
            key={index}
            onClick={() => onCategorySelect(category.slug)}
            className="group cursor-pointer flex-shrink-0 w-[100px]"
          >
            <div
              className={`flex flex-col items-center text-center p-2 bg-white rounded-sm border hover:shadow-md transition-all duration-300 hover:-translate-y-1 ${
                selectedCategory === category.slug
                  ? "border-orange-300 shadow-sm"
                  : "border-gray-100 hover:border-orange-200"
              }`}
            >
              <div className="w-full aspect-square mb-2 overflow-hidden rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0">
                <Image
                  src={category?.image ? category.image : "/amul1.jpg"}
                  alt={category?.name || "Category Image"}
                  width={100}
                  height={100}
                  className="w-full h-full object-cover transform transition-all duration-500 group-hover:scale-110"
                />
              </div>
              <div className="h-8 sm:h-9 flex items-center justify-center w-full">
                <h4
                  className={`text-[13px] font-semibold leading-tight text-center transition-colors duration-300 ${
                    selectedCategory === category.slug
                      ? "text-orange-600"
                      : "text-gray-800 group-hover:text-orange-600"
                  }`}
                >
                  {category.name}
                </h4>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => scroll("right")}
        className={`absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-50 transition-all duration-200 ${
          !canScrollRight ? "opacity-0 cursor-not-allowed" : "hover:scale-110"
        }`}
        disabled={!canScrollRight}
      >
        <ChevronRight className="w-5 h-5 text-gray-600" />
      </button>
    </div>
  );
};

export default CategorySlider;
