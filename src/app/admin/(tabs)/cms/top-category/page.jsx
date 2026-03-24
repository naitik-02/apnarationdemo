"use client";
import React, { useState, useEffect, useMemo } from "react";
import { ArrowLeft, Eye, Star, Grid, Search, Plus, Trash2 } from "lucide-react";
import { useCategoryContext } from "@/context/category";
import { useTopCategoriesContext } from "@/context/topcategory";

const TopCategoriesPage = () => {
  const { categories, fetchCategories, loading } = useCategoryContext();

  const {
    topCategories,
    addTopCategories,
    removeTopCategory,
    btnLoading,
    topCategoriesLoading,
    fetchTopCategories
  } = useTopCategoriesContext();



  useEffect(()=>{
    fetchTopCategories()
  },[])

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const handleAddTopCategories = async () => {
    if (btnLoading || selectedCategories.length === 0) return;

    await addTopCategories(selectedCategories);
    setSelectedCategories([]);
  };

  const handleDeleteTopCategory = async (categoryId) => {
    if (btnLoading) return;

    if (!window.confirm("Are you sure you want to remove this category from top categories?")) {
      return;
    }

    await removeTopCategory(Number(categoryId));

    setSelectedCategories(prev =>
      prev.filter(id => id !== Number(categoryId))
    );
  };

  // ✅ Toggle
  const toggleCategorySelection = (categoryId) => {
    const id = Number(categoryId);

    setSelectedCategories(prev =>
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  // ✅ Memo filter (UI same)
  const availableCategories = useMemo(() => {
    return categories.filter(category =>
      !topCategories.some(topCat => topCat.id === category.id) &&
      category.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [categories, topCategories, searchTerm]);

  useEffect(() => {
    fetchCategories();
  }, []);

  // if (loading || topCategoriesLoading) {
  //   return (
  //     <div className="min-h-screen bg-gray-50 flex items-center justify-center">
  //       <div className="text-center">
  //         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
  //         <p className="mt-4 text-gray-600">Loading categories...</p>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button type="button" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft size={20} className="text-gray-600" />
            </button>

            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Top Categories Management
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Select and manage categories to display as top categories
              </p>
            </div>
          </div>

          <button
            onClick={handleAddTopCategories}
            disabled={btnLoading || selectedCategories.length === 0}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Plus size={16} />
            {btnLoading ? "Adding..." : `Add Selected (${selectedCategories.length})`}
          </button>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900 flex items-center gap-2">
                    <Grid size={16} />
                    Available Categories
                  </h3>

                  <span className="text-sm text-gray-500">
                    {availableCategories.length} categories available
                  </span>
                </div>

                {/* Search */}
                <div className="relative">
                  <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Search categories..."
                  />
                </div>
              </div>

              <div className="p-4">
                {availableCategories.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Grid size={48} className="mx-auto mb-4 text-gray-300" />
                    <p>No categories available</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {availableCategories.map(category => (
                      <div
                        key={category.id}
                        onClick={() => toggleCategorySelection(category.id)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedCategories.includes(Number(category.id))
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {category.image && (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="w-10 h-10 rounded-full object-cover"
                              onError={(e) => (e.target.style.display = "none")}
                            />
                          )}

                          <div>
                            <h4 className="font-medium">{category.name}</h4>
                            <p className="text-sm text-gray-500">
                              {category.description || "No description"}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-medium text-gray-900 flex items-center gap-2">
                  <Star size={16} />
                  Current Top Categories
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  {topCategories.length} categories selected
                </p>
              </div>

              <div className="p-4 space-y-3">
                {topCategories.map(category => (
                  <div key={category.id} className="p-4 border rounded-lg flex justify-between items-center">
                    <div className="flex gap-3 items-center">
                      {category.image && (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="w-8 h-8 rounded-full object-cover"
                          onError={(e) => (e.target.style.display = "none")}
                        />
                      )}

                      <div>
                        <h4 className="font-medium text-sm">{category.name}</h4>
                        <p className="text-xs text-gray-500">
                          {category.description || "No description"}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteTopCategory(category.id)}
                      disabled={btnLoading}
                      className="p-1 text-red-600 hover:text-red-700 disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
              <h4 className="font-medium text-blue-900 mb-2">📊 Quick Stats</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p><strong>Total:</strong> {categories.length}</p>
                <p><strong>Top:</strong> {topCategories.length}</p>
                <p><strong>Available:</strong> {availableCategories.length}</p>
                <p><strong>Selected:</strong> {selectedCategories.length}</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default TopCategoriesPage;
