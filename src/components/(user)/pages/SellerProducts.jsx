"use client";
import React, {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  Package,
  LayoutGrid,
  Share2,
  Check,
  MapPin,
  Star,
  CheckCircle2,
  Store,
} from "lucide-react";
import Productcard from "@/components/(user)/productcard";
import CategoryDescription from "@/components/(user)/CategoryDescription";
import { useSubcategoryContext } from "@/context/subcategory";
import { useCategoryContext } from "@/context/category";
import Loading from "@/components/loading";
import { useRouter, useSearchParams } from "next/navigation";
import CategorySlider from "../CategorySlider";

const SellerProducts = ({ slug, seller }) => {

  console.log("slug", slug)
  console.log("seller" , seller)
  
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filters, setFilters] = useState({
    selectedBrands: [],
    sortBy: "name-asc",
  });
  const [copied, setCopied] = useState(false);
  const [sellerCategories, setSellerCategories] = useState([]);

  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);
  const isFetchingRef = useRef(false);
  const isScrollFetchRef = useRef(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get("category") || "all";
  const pageFromUrl = parseInt(searchParams.get("page") || "1", 10);

  // Skeleton component
  const ProductSkeleton = () => (
    <div className="animate-pulse">
      <div className="bg-gray-200 rounded-sm aspect-square w-full mb-2" />
      <div className="h-3 bg-gray-200 rounded w-3/4 mb-1" />
      <div className="h-3 bg-gray-200 rounded w-1/2" />
    </div>
  );

  const handleShareUrl = async () => {
    const url = window.location.origin + `/products/${slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: seller?.storeName || "Store",
          text: `Check out products from ${seller?.storeName}`,
          url: url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.log("Share cancelled or failed");
    }
  };

  const fetchSellerProducts = useCallback(
    async (categorySlug, page = 1, append = false) => {
      if (!slug) return;
      setLoading(true);
      try {
        const catPath = categorySlug === "all" ? "all" : categorySlug;
        const res = await fetch(
          `/api/User/products/${catPath}?shop=${slug}&page=${page}&limit=12`,
        );
        const data = await res.json();
        if (data.products) {
          setProducts((prev) =>
            append ? [...prev, ...data.products] : data.products,
          );
          setPagination(data.pagination);
          hasMoreRef.current = page < (data.pagination?.totalPages ?? 1);
        }
      } catch (err) {
        console.error("Seller products fetch error:", err);
      } finally {
        setLoading(false);
      }
    },
    [slug],
  );

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/User/seller-categories?shop=${seller.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.categories) setSellerCategories(data.categories);
      })
      .catch((err) => console.error("Categories fetch error:", err));
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    if (isScrollFetchRef.current) {
      isScrollFetchRef.current = false;
      return;
    }
    pageRef.current = pageFromUrl;
    hasMoreRef.current = true;
    isFetchingRef.current = false;
    setSelectedCategory(categoryFromUrl);
    fetchSellerProducts(categoryFromUrl, pageFromUrl, false);
  }, [slug, categoryFromUrl, pageFromUrl]);

  // Scroll handler - 800px threshold for smooth pre-loading
  const handleScroll = useCallback(() => {
    const nearBottom =
      window.innerHeight + document.documentElement.scrollTop + 800 >=
      document.documentElement.offsetHeight;

    if (nearBottom && !isFetchingRef.current && hasMoreRef.current) {
      const nextPage = pageRef.current + 1;
      pageRef.current = nextPage;
      isFetchingRef.current = true;
      fetchSellerProducts(selectedCategory, nextPage, true).finally(() => {
        isFetchingRef.current = false;
      });
    }
  }, [fetchSellerProducts, selectedCategory]);

  // Scroll listener
  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const handleCategoryChange = useCallback(
    (catSlug) => {
      setSelectedCategory(catSlug);
      setFilters({ selectedBrands: [], sortBy: "name-asc" });
      pageRef.current = 1;
      hasMoreRef.current = true;
      const params = new URLSearchParams();
      if (catSlug !== "all") params.set("category", catSlug);
      params.set("page", "1");
      router.push(`/products/${slug}?${params.toString()}`);
    },
    [slug, router],
  );

  const availableBrands = useMemo(() => {
    if (!products.length) return [];
    return [
      ...new Set(
        products.map((p) => p.brand?.name).filter((b) => b && b.trim() !== ""),
      ),
    ].sort();
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter((product) => {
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
  }, [products, filters]);

  const handleBrandToggle = (brand) => {
    setFilters((prev) => ({
      ...prev,
      selectedBrands: prev.selectedBrands.includes(brand)
        ? prev.selectedBrands.filter((b) => b !== brand)
        : [...prev.selectedBrands, brand],
    }));
  };

  const handleSortChange = (sortValue) => {
    setFilters((prev) => ({ ...prev, sortBy: sortValue }));
  };

  const clearFilters = () => {
    setFilters({ selectedBrands: [], sortBy: "name-asc" });
  };

  const getActiveFiltersCount = () => filters.selectedBrands.length;

  const currentCategoryName =
    selectedCategory === "all"
      ? "All Products"
      : sellerCategories.find((c) => c.slug === selectedCategory)?.name ||
        "Products";

  const getInitials = (name) => {
    return (
      name
        ?.split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "S"
    );
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="relative overflow-hidden bg-white rounded-sm border border-gray-100 shadow-xl min-h-[300px] sm:min-h-[400px] flex flex-col justify-center">
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=1200&auto=format&fit=crop"
              className="w-full h-full object-cover"
              alt="Banner"
            />
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]" />
          </div>

          <div className="relative p-6 sm:p-10 flex flex-col items-center text-center gap-6">
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-white shadow-2xl bg-white relative z-10 mx-auto">
                <div className="w-full h-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-white text-3xl sm:text-4xl font-black">
                  {getInitials(seller?.storeName)}
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full">
              <div className="flex items-center justify-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-white bg-green-500 px-3 py-1 rounded-full uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  Active
                </span>
              </div>
              <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight truncate mb-4 drop-shadow-xl">
                {seller?.storeName
                  ? seller.storeName.charAt(0).toUpperCase() +
                    seller.storeName.slice(1)
                  : `${slug}`}
              </h1>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/30 bg-white/10 text-white">
                  <Package className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-bold">
                    {pagination?.totalProducts ?? "0"} Products
                  </span>
                </div>
                {seller?.storeAddress && (
                  <div className="flex items-center gap-2 text-white bg-black/30 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20">
                    <MapPin className="w-4 h-4 text-orange-400" />
                    <span className="text-sm font-medium truncate max-w-[200px]">
                      {seller.storeAddress}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full sm:w-auto flex flex-col items-center gap-3">
              <button
                onClick={handleShareUrl}
                className={`w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-3 text-sm font-black rounded-sm transition-all px-4 active:scale-95 shadow-lg ${
                  copied
                    ? "bg-green-600 text-white"
                    : "bg-white text-gray-900 hover:bg-gray-100"
                }`}
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>COPIED!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-5 h-5" />
                    <span>SHARE</span>
                  </>
                )}
              </button>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-5 h-5 ${
                      i < (seller?.rating || 4)
                        ? "text-yellow-400"
                        : "text-gray-400"
                    } fill-current`}
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <CategorySlider
        categories={sellerCategories}
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategoryChange}
      />

      <div className="max-w-7xl mx-auto ">
        <div className="rounded-sm border border-gray-200 bg-white p-3 sm:p-4 mb-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                {currentCategoryName}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                {filteredAndSortedProducts.length}
                {pagination?.totalProducts
                  ? ` of ${pagination.totalProducts}`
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

        {loading && products.length === 0 && <Loading />}

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-2">
          {filteredAndSortedProducts.map((product) => (
            <Productcard key={product.id} product={product} />
          ))}
        </div>

        {loading && products.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-2 mt-2">
            {[...Array(6)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        )}

        {!hasMoreRef.current && !loading && products.length > 0 && (
          <div className="flex items-center justify-center gap-3 py-8">
            <div className="h-px bg-gray-200 w-16" />
            <span className="text-xs text-gray-400">All products loaded</span>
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
                href="tel:8210958314"
                className="font-bold text-green-600 hover:underline"
              >
                {" "}
                8210958314
              </a>
            </p>
          </div>
        )}

        <CategoryDescription content={products[0]?.subcategory?.description} />
      </div>
    </div>
  );
};

export default SellerProducts;
