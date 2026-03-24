"use client";

import React, { useEffect, useRef } from "react";
import Swiper from "swiper/bundle";
import "swiper/css/bundle";
import { useRouter } from "next/navigation";
import { GSP_NO_RETURNED_VALUE } from "next/dist/lib/constants";

const HomeHero = ({ sliders = [] }) => {
  const router = useRouter();
  const swiperRef = useRef(null);

  useEffect(() => {
    if (swiperRef.current) {
      swiperRef.current.destroy(true, true);
      swiperRef.current = null;
    }

    const initSwiper = () => {
      const swiperElement = document.querySelector(".hero-swiper");
      const swiperWrapper = document.querySelector(".hero-swiper .swiper-wrapper");

      if (!swiperElement || !swiperWrapper) return;

      const slides = swiperWrapper.querySelectorAll(".swiper-slide");
      if (slides.length === 0) return;

      try {
        swiperRef.current = new Swiper(".hero-swiper", {
          loop: sliders.length > 1,
          slidesPerView: 1,
          spaceBetween: 0,
          speed: 600,
          autoplay:
            sliders.length > 1
              ? { delay: 4500, disableOnInteraction: false }
              : false,
          pagination: {
            el: ".hero-pagination",
            clickable: true,
            bulletClass: "hero-bullet",
            bulletActiveClass: "hero-bullet-active",
          },
          navigation: {
            nextEl: ".hero-btn-next",
            prevEl: ".hero-btn-prev",
          },
          effect: "fade",
          fadeEffect: { crossFade: true },
        });

        const onEnter = () => swiperRef.current?.autoplay?.stop();
        const onLeave = () => swiperRef.current?.autoplay?.start();

        swiperElement.addEventListener("mouseenter", onEnter);
        swiperElement.addEventListener("mouseleave", onLeave);

        // cleanup
        return () => {
          swiperElement.removeEventListener("mouseenter", onEnter);
          swiperElement.removeEventListener("mouseleave", onLeave);
        };
      } catch (error) {
        console.error("Swiper init error:", error);
      }
    };

    const cleanupEvents = initSwiper();

    return () => {
      if (cleanupEvents) cleanupEvents();
      if (swiperRef.current) {
        swiperRef.current.destroy(true, true);
        swiperRef.current = null;
      }
    };
  }, [sliders]);

  if (!sliders || sliders.length === 0) {

  
    return 

  }
  

  return (
    <div className="relative w-full mb-0">
      <div className="hero-swiper w-full h-50 md:h-90 rounded-lg overflow-hidden shadow-xl bg-slate-900 relative">
        <div className="swiper-wrapper">
          {sliders.map((slide, index) => (
            <div
              key={`slide-${slide.id || index}`}
              className="swiper-slide relative"
            >
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${slide.backgroundImage})` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent"></div>
              </div>

              <div className="relative z-10 h-full flex items-center px-6 sm:px-8 lg:px-12">
                <div className="max-w-lg">
                  <h1 className="text-sm sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight">
                    {slide.title}
                  </h1>

                  <div
                    className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-md mt-3"
                    dangerouslySetInnerHTML={{ __html: slide.description }}
                  />

                  <button
                    onClick={() => router.push(`/category/${slide.category?.slug}`)}
                    className="mt-5 group relative inline-flex items-center px-3 py-2 text-[14px] bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold rounded-lg transition-all duration-300"
                  >
                    Shop Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {sliders.length > 1 && (
          <>
            <button className="hero-btn-prev absolute left-1 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/5 hover:bg-white/30 rounded-full hidden md:flex items-center justify-center" />
            <button className="hero-btn-next absolute right-1 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/5 hover:bg-white/30 rounded-full hidden md:flex items-center justify-center" />
            <div className="hero-pagination absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2"></div>
          </>
        )}
      </div>
    </div>
  );
};

export default HomeHero;
