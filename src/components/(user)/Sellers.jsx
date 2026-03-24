"use client";
import React from "react";
import { ArrowRight, Store } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const Sellers = ({ sellers = [] }) => {
  return (
    <div className="max-w-7xl mt-4">
      <div className="flex items-center justify-between mb-4 sm:mb-4">
        <h2 className="text-2xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
          <span className="block sm:hidden">Sellers Near You</span>

          <span className="hidden sm:block">
            Sellers Near You to Find Nearby Shops & Trusted Sellers!
          </span>
        </h2>
        <Link
          href="/sellers"
          className="flex items-center gap-1 text-sm sm:text-lg font-semibold text-pink-600 hover:text-blue-500 transition-all duration-200"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-3 md:gap-4">
        {sellers?.map((s) => (
          <Link key={s.id} href={`/products/${s.slug}`}>
            <div className="group cursor-pointer flex flex-col items-center text-center p-2 bg-white rounded-xl border border-gray-100 hover:border-orange-300 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full">
              <div className="relative w-full aspect-square mb-2 overflow-hidden rounded-lg bg-gradient-to-br from-orange-50 to-pink-50 flex-shrink-0">
                {s.image ? (
                  <Image
                    src={s.image}
                    alt={s.storeName}
                    fill
                    className="object-cover transform transition-all duration-500 group-hover:scale-110"
                    sizes="(max-width: 768px) 33vw, (max-width: 1024px) 16vw, 11vw"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-100 to-pink-100">
                    <Store
                      size={28}
                      className="text-orange-400 group-hover:text-orange-500 transition-colors duration-300"
                    />
                  </div>
                )}
              </div>

              <div className="h-8 sm:h-9 flex items-center justify-center w-full px-1">
                <h4 className="text-[12px] sm:text-[13px] font-semibold text-gray-700 group-hover:text-orange-600 transition-colors duration-300 leading-tight line-clamp-2">
                  {s.storeName.charAt(0).toUpperCase() + s.storeName.slice(1)}
                </h4>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Sellers;
