"use client";
import Productcard from "@/components/(user)/productcard";
import { Filter } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";

const SearchPage = () => {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState({ products: [], categories: [] });
  const [searchLoading, setSearchLoading] = useState(false);

  const fetchSearchResults = useCallback(async (searchQuery) => {
    try {
      if (!searchQuery || searchQuery.trim() === "") {
        setSearchResults({ products: [], categories: [] });
        return;
      }
      setSearchLoading(true);
      const { data } = await axios.get(
        `/api/User/products/fetch?search=${encodeURIComponent(searchQuery)}`
      );
      setSearchResults({
        products: data?.products || [],
        categories: data?.categories || [],
      });
    } catch (error) {
      console.error("Search Fetch Error:", error);
      setSearchResults({ products: [], categories: [] });
    } finally {
      setSearchLoading(false);
    }
  }, []);

  useEffect(() => {
    const query = searchParams.get("q") || "";
    setSearch(query);
    fetchSearchResults(query);
  }, [searchParams, fetchSearchResults]);

  const { products, categories } = searchResults;
  const hasResults = products.length > 0 || categories.length > 0;

  return (
    <div className="min-h-screen mt-4">
      <div className="max-w-7xl mx-auto">
        {searchLoading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Searching...</p>
          </div>
        )}

        {!searchLoading && search && (
          <>
            {categories.length > 0 && (
              <div className="">
                <h3 className="text-2xl font-bold text-gray-900  tracking-wide">
                  Categories
                </h3>
                <div className="flex flex-col">
                  {categories.slice(0, 5).map((cat) => (
                    <Link href={`/category/${cat.slug}`} key={cat.id}>
                      <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                        {cat?.image && (
                          <Image
                            src={cat.image}
                            alt={cat.name}
                            height={60}
                            width={60}
                            className="object-cover rounded"
                          />
                        )}
                        <span className="text-gray-700">{cat.name}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {products.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-900">
                  Showing results for "{search}"
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {products.map((product, index) => (
                    <div key={index} className="hover:shadow-md transition-shadow">
                      <Productcard product={product} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!hasResults && (
              <div className="text-center pt-12">
                <div className="text-gray-400 mb-3">
                  <Filter size={32} className="mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No results found
                </h3>
                <p className="text-gray-600">Try different search terms</p>
              </div>
            )}
          </>
        )}

        {!searchLoading && !search && (
          <div className="text-center py-16 bg-white rounded-lg border">
            <h2 className="text-xl font-medium text-gray-900 mb-2">
              Start searching
            </h2>
            <p className="text-gray-600">
              Use the search bar above to find products and categories
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;