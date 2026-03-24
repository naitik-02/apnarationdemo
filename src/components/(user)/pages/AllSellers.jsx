"use client";
import React, { useState } from "react";
import { Store, Search } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const AllSellers = ({ sellers = [] }) => {
  const [query, setQuery] = useState("");

  console.log("sellers", sellers)

  const filtered = sellers.filter((s) =>
    s.storeName.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 tracking-tight mb-4">
          All Sellers
        </h1>

        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by store name..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent bg-white shadow-sm"
          />
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500 mb-4">
        {filtered.length} seller{filtered.length !== 1 ? "s" : ""} found
      </p>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-3 md:gap-4">
          {filtered.map((s) => (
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
                    {s.storeName}
                  </h4>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Store size={48} className="mb-3 opacity-30" />
          <p className="text-sm">No sellers found for "{query}"</p>
        </div>
      )}
    </div>
  );
};

export default AllSellers;
