"use client";
import React, {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import CategorySlider from "@/components/(user)/CategorySlider";
import Productcard from "@/components/(user)/productcard";
import CategoryDescription from "@/components/(user)/CategoryDescription";
import { useSubcategoryContext } from "@/context/subcategory";
import { useProductContext } from "@/context/product";
import Loading from "@/components/loading";
import { useRouter, useSearchParams } from "next/navigation";

const Category = ({ slug }) => {
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [brandSearchQuery, setBrandSearchQuery] = useState("");
  const category = slug[0];
  const { subcategories, fetchSubcategories } = useSubcategoryContext();
  const {
    categoryProducts,
    fetchProductsByCategory,
    fetchProductsBySubcategory,
    loading,
    pagination,
  } = useProductContext();

  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);
  const loadingRef = useRef(false);
  const isSubcategoryActiveRef = useRef(false);
  const isFetchingRef = useRef(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const subcategoryFromUrl = searchParams.get("subcategory") || "all";
  const [filters, setFilters] = useState({
    selectedBrands: [],
    sortBy: "name-asc",
  });

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    if (pagination?.totalPages !== undefined) {
      hasMoreRef.current = pageRef.current < pagination.totalPages;
      console.log(
        `Page: ${pageRef.current}, TotalPages: ${pagination.totalPages}, HasMore: ${hasMoreRef.current}`,
      );
    }
  }, [pagination]);

  useEffect(() => {
    fetchSubcategories();
  }, []);

  useEffect(() => {
    if (!category) return;
    pageRef.current = 1;
    hasMoreRef.current = true;
    isFetchingRef.current = false;
    if (subcategoryFromUrl === "all") {
      isSubcategoryActiveRef.current = false;
      setSelectedSubcategory("all");
      fetchProductsByCategory(category, 1, 12, false);
    } else {
      isSubcategoryActiveRef.current = true;
      setSelectedSubcategory(subcategoryFromUrl);
      fetchProductsBySubcategory(category, subcategoryFromUrl);
    }
  }, [category, subcategoryFromUrl]);

  const handleSubcategoryChange = useCallback(
    (newSubcategory) => {
      setSelectedSubcategory(newSubcategory);
      pageRef.current = 1;
      hasMoreRef.current = true;
      if (newSubcategory === "all") {
        router.push(`/category/${category}`);
        isSubcategoryActiveRef.current = false;
        fetchProductsByCategory(category, 1, 10, false);
      } else {
        router.push(`/category/${category}?subcategory=${newSubcategory}`);
        isSubcategoryActiveRef.current = true;
        fetchProductsBySubcategory(category, newSubcategory);
      }
    },
    [category],
  );

  const handleScroll = useCallback(() => {
    if (isSubcategoryActiveRef.current) return;
    const nearBottom =
      window.innerHeight + document.documentElement.scrollTop + 800 >=
      document.documentElement.offsetHeight;
    if (nearBottom && !isFetchingRef.current && hasMoreRef.current) {
      const nextPage = pageRef.current + 1;
      pageRef.current = nextPage;
      isFetchingRef.current = true;
      fetchProductsByCategory(category, nextPage, 10, true).finally(() => {
        isFetchingRef.current = false;
      });
    }
  }, [category]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // const availableBrands = useMemo(() => {
  //   if (!categoryProducts.length) return [];
  //   return [
  //     ...new Set(
  //       categoryProducts
  //         .map((p) => p.brand?.name)
  //         .filter((b) => b && b.trim() !== ""),
  //     ),
  //   ].sort();
  // }, [categoryProducts]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = categoryProducts.filter((product) => {
      const brand = product.brand?.name;
      if (filters.selectedBrands.length > 0) {
        if (!brand || !filters.selectedBrands.includes(brand)) return false;
      }
      return true;
    });

    if (pageRef.current === 1) {
      filtered.sort((a, b) => {
        switch (filters.sortBy) {
          case "name-asc":
            return (a.title || "").localeCompare(b.title || "");
          case "name-desc":
            return (b.title || "").localeCompare(a.title || "");
          case "price-asc": {
            const pA = a.finalPrice || a.units?.[0]?.finalPrice || 0;
            const pB = b.finalPrice || b.units?.[0]?.finalPrice || 0;
            return pA - pB;
          }
          case "price-desc": {
            const pA = a.finalPrice || a.units?.[0]?.finalPrice || 0;
            const pB = b.finalPrice || b.units?.[0]?.finalPrice || 0;
            return pB - pA;
          }
          default:
            return 0;
        }
      });
    }

    return filtered;
  }, [categoryProducts, filters]);

  const filterSubcategory = subcategories.filter(
    (sub) => sub.category?.slug === category,
  );

  const getCurrentCategoryName = () => {
    if (selectedSubcategory === "all") return "All Products";
    return (
      subcategories.find((sub) => sub.slug === selectedSubcategory)?.name ||
      "Products"
    );
  };

  // const handleBrandToggle = (brand) => {
  //   setFilters((prev) => ({
  //     ...prev,
  //     selectedBrands: prev.selectedBrands.includes(brand)
  //       ? prev.selectedBrands.filter((b) => b !== brand)
  //       : [...prev.selectedBrands, brand],
  //   }));
  // };

  const handleSortChange = (sortValue) => {
    setFilters((prev) => ({ ...prev, sortBy: sortValue }));
  };

  // const clearFilters = () => {
  //   setFilters({ selectedBrands: [], sortBy: "name-asc" });
  //   setBrandSearchQuery("");
  // };

  const getActiveFiltersCount = () => filters.selectedBrands.length;

  const ProductSkeleton = () => (
    <div className="animate-pulse">
      <div className="bg-gray-200 rounded-sm aspect-square w-full mb-2" />
      <div className="h-3 bg-gray-200 rounded w-3/4 mb-1" />
      <div className="h-3 bg-gray-200 rounded w-1/2" />
    </div>
  );

  return (
    <div>
      <div className="max-w-7xl mx-auto mt-4">
        <CategorySlider
          categories={filterSubcategory}
          selectedCategory={selectedSubcategory}
          onCategorySelect={handleSubcategoryChange}
        />

        <div className="flex gap-4 lg:gap-6">
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-sm border border-gray-200 p-3 sm:p-4 mb-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h2 className="text-base sm:text-xl font-bold text-gray-900 truncate">
                    {getCurrentCategoryName()}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                    {filteredAndSortedProducts.length}{" "}
                    {pagination?.totalProducts
                      ? `of ${pagination.totalProducts}`
                      : ""}{" "}
                    products
                    {getActiveFiltersCount() > 0 && (
                      <span className="ml-1 text-blue-600 font-medium">
                        (filtered)
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="w-[140px] sm:w-[180px] px-2 py-1.5 text-xs sm:text-sm border border-gray-200 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    <option value="name-asc">Name (A to Z)</option>
                    <option value="name-desc">Name (Z to A)</option>
                    <option value="price-asc">Price (Low to High)</option>
                    <option value="price-desc">Price (High to Low)</option>
                  </select>
                </div>
              </div>
            </div>

            {loading && categoryProducts.length === 0 && <Loading />}

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-2">
              {filteredAndSortedProducts.map((product, index) => (
                <Productcard key={index} product={product} />
              ))}
            </div>

            {/* ✅ Skeleton append loading ke waqt */}
            {loading && categoryProducts.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-2 mt-2">
                {[...Array(6)].map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            )}

            {!hasMoreRef.current &&
              !loading &&
              categoryProducts.length > 0 &&
              !isSubcategoryActiveRef.current && (
                <div className="flex items-center justify-center gap-3 py-8">
                  <div className="h-px bg-gray-200 w-16" />
                  <span className="text-xs text-gray-400">
                    All products loaded
                  </span>
                  <div className="h-px bg-gray-200 w-16" />
                </div>
              )}

            {filteredAndSortedProducts.length === 0 && !loading && (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <span className="text-3xl">🏪</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  No sellers available in your area at the moment
                </h3>
                <p className="text-sm text-gray-500">
                  👉 Want to grow your business?{" "}
                  <a
                    href="/auth/seller-register/"
                    className="text-blue-600 font-medium underline hover:text-blue-800"
                  >
                    List your shop with us today!
                  </a>
                </p>
                <p className="text-sm text-gray-500">
                  👉 For more information, please contact us at
                  <a
                    href="tel:9718925775"
                    className="font-bold text-green-600 hover:underline"
                  >
                    {" "}
                    9718925775
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>

        <CategoryDescription
          content={categoryProducts[0]?.subcategory?.description}
        />
      </div>
    </div>
  );
};

export default Category;
