"use client";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { ChevronRight, Search, Grid3X3, List, Filter } from "lucide-react";
import { useSubcategoryContext } from "@/context/subcategory";

const Allcategories = ({ categories }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [expandedCategories, setExpandedCategories] = useState({});

  const { subcategories, fetchSubcategories } = useSubcategoryContext();

  useEffect(() => {
    fetchSubcategories();
  }, []);

  const getCategoryWithSubs = (categoryId) =>
    subcategories.filter((sub) => sub.category.id === categoryId);

  const filteredCategories = categories
    .filter(
      (cat) =>
        cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getCategoryWithSubs(cat.id).some((sub) =>
          sub.name.toLowerCase().includes(searchTerm.toLowerCase()),
        ),
    )
    .map((cat) => ({ ...cat, subcategories: getCategoryWithSubs(cat.id) }))
    .filter((cat) => cat.subcategories.length > 0);

  const toggleCategory = (categoryId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  return (
    <div className="min-h-screen mt-4">
      <div className="max-w-7xl mx-auto">
        <div className="pb-5  border-gray-200 ">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Categories
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {filteredCategories.length} Categories available
              </p>
            </div>

            <div className="flex items-center gap-0.5 border border-gray-200 rounded-sm p-0.5 bg-gray-50">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-sm transition-colors ${
                  viewMode === "grid"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-sm transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search categories or subcategories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-sm focus:ring-1 focus:ring-orange-400 focus:border-orange-400 outline-none bg-white"
            />
          </div>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Filter className="w-5 h-5 text-gray-400" />
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              No categories found
            </h3>
            <p className="text-xs text-gray-500">
              {searchTerm
                ? `No results for "${searchTerm}"`
                : "No categories available"}
            </p>
          </div>
        ) : (
          <div
            className={`grid gap-4 pb-8 ${
              viewMode === "grid" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {filteredCategories.map((category) => {
              const isExpanded =
                expandedCategories[category.id] || viewMode === "grid";
              const displaySubcategories = isExpanded
                ? category.subcategories
                : category.subcategories.slice(0, 8);

              return (
                <div
                  key={category.id}
                  className="bg-white rounded-xl border border-gray-100 hover:border-orange-200 hover:shadow-sm transition-all overflow-hidden"
                >
                 <Link href={`/category/${category.slug}`}>
                 
                  <div className="relative flex items-center gap-4 px-4 py-3.5 border-b border-gray-100">
                    {category?.image && category.image.trim() !== "" ? (
                      <div className="w-20 h-20 flex-shrink-0 rounded-sm overflow-hidden border border-gray-100 bg-orange-50">
                        <img
                          src={category.image}
                          alt={category.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-11 h-11 flex-shrink-0 rounded-sm bg-orange-50 flex items-center justify-center text-orange-500 font-bold text-lg border border-orange-100">
                        {category.name.charAt(0)}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h2 className="text-sm font-semibold text-gray-900 leading-tight truncate">
                        {category?.name?.charAt(0).toUpperCase() + category?.name?.slice(1)}
                      </h2>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {category.subcategories.length} subcategories
                      </p>
                    </div>

                    {viewMode === "list" &&
                      category.subcategories.length > 8 && (
                        <button
                          onClick={() => toggleCategory(category.id)}
                          className="text-xs font-medium text-orange-600 hover:text-orange-700 flex-shrink-0"
                        >
                          {isExpanded
                            ? "Show less"
                            : `+${category.subcategories.length - 8} more`}
                        </button>
                      )}
                  </div>
                 </Link>

                 
                  <div className="p-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {displaySubcategories.map((subcategory) => (
                        <Link
                          key={subcategory.id}
                          href={`/category/${category.slug}/?subcategory=${subcategory.slug}`}
                          className="group flex items-center justify-between gap-1 px-2.5 py-2 text-xs text-gray-600 font-medium bg-gray-50 hover:bg-orange-50 hover:text-orange-700 rounded-sm border border-transparent hover:border-orange-100 transition-all"
                        >
                          <span className="truncate">{subcategory?.name?.charAt(0).toUpperCase() + subcategory?.name?.slice(1)}</span>
                          <ChevronRight className="w-3 h-3 flex-shrink-0 text-gray-300 group-hover:text-orange-400 transition-colors" />
                        </Link>
                      ))}
                    </div>

                    {viewMode === "list" &&
                      category.subcategories.length > 8 &&
                      !isExpanded && (
                        <button
                          onClick={() => toggleCategory(category.id)}
                          className="w-full mt-2 text-xs text-gray-500 hover:text-gray-700 py-1.5 border border-dashed border-gray-200 rounded-sm hover:border-gray-300 transition-colors"
                        >
                          Show {category.subcategories.length - 8} more
                        </button>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Allcategories;
