"use client";
import React from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const Allcategories = ({ topCategories = [] }) => {
  return (
    <div className="max-w-7xl mt-4">
      <div className="flex items-center justify-between mb-4 sm:mb-4">
        <h2 className="text-2xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
          All Categories
        </h2>
        <Link
          href="/categories"
          className="flex items-center gap-1 text-sm sm:text-lg font-semibold text-pink-600 hover:text-blue-500 transition-all duration-200"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>

    <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-4 md:gap-4">
        {topCategories?.map((category) => (
          <Link key={category.id} href={`/category/${category.slug}`}>
            <div className="group cursor-pointer flex flex-col items-center text-center p-2 sm:p-3 bg-white rounded-sm border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all duration-300 hover:-translate-y-1 h-full">
              <div className="w-full aspect-square mb-2 overflow-hidden rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover transform transition-all duration-500 group-hover:scale-110"
                />
              </div>

              <div className="h-8 sm:h-9 flex items-center justify-center w-full">
                <h4 className="text-[13px] font-semibold text-gray-800 p-hover:text-orange-600 transition-colors duration-300  leading-tight text-center">
                  {category.name}
                </h4>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Allcategories;