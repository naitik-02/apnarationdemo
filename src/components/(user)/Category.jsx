"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import Productcard from "./productcard";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const Category = ({
  topCategories = [],
  catOneProducts = [],
  catTwoProducts = [],
  catThreeProducts = [],
  catFourProducts = [],
  catFiveProducts = [],
  catSixProducts = [],
}) => {
  const productGroups = [
    catOneProducts,
    catTwoProducts,
    catThreeProducts,
    catFourProducts,
    catFiveProducts,
    catSixProducts,

  ];

  return (
    <>
      <div className="mt-4">
        {topCategories.map((category, index) => {
          const categoryProductList = productGroups[index] || [];
          if (categoryProductList.length === 0) return null;
          return (
            <div key={category.id} className="mb-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">
                  {category.name}
                </h2>
                <Link
                  href={`/category/${category.slug}`}
                  className="flex items-center gap-1 text-lg font-semibold text-pink-600 hover:text-blue-500 transition-all duration-200 group"
                >
                  View All
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform duration-200"
                  />
                </Link>
              </div>
              <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                spaceBetween={20}
                navigation
                autoplay={{
                  delay: 4000,
                  disableOnInteraction: false,
                }}
                breakpoints={{
                  320: { slidesPerView: 2, spaceBetween: 15 },
                  480: { slidesPerView: 2, spaceBetween: 15 },
                  640: { slidesPerView: 3, spaceBetween: 15 },
                  768: { slidesPerView: 4, spaceBetween: 15 },
                  1024: { slidesPerView: 6, spaceBetween: 15 },
                  1280: { slidesPerView: 7, spaceBetween: 15 },
                }}
                className="w-full my-swiper"
              >
                {categoryProductList.map((product, index) => (
                  <SwiperSlide key={index}>
                    <Productcard product={product} />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          );
        })}
      </div>
      <style jsx global>{`
        .my-swiper .swiper-button-next,
        .my-swiper .swiper-button-prev {
          color: white;
          background-color: rgba(0, 0, 0, 0.5);
          border-radius: 50%;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          margin-top: 0;
          transform: translateY(-50%);
        }

        .my-swiper .swiper-button-next:hover,
        .my-swiper .swiper-button-prev:hover {
          background-color: rgba(0, 0, 0, 0.8);
          transform: translateY(-50%) scale(1.1);
        }

        .my-swiper .swiper-button-next::after,
        .my-swiper .swiper-button-prev::after {
          font-size: 12px;
          font-weight: bold;
        }

        .my-swiper .swiper-button-next {
          right: 10px;
        }

        .my-swiper .swiper-button-prev {
          left: 10px;
        }

        .my-swiper .swiper-button-disabled {
          opacity: 0;
          cursor: not-allowed;
        }

        @media (max-width: 640px) {
          .my-swiper .swiper-button-next,
          .my-swiper .swiper-button-prev {
            display: none;
          }
        }
      `}</style>
    </>
  );
};

export default Category;
