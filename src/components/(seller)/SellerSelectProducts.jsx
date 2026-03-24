"use client";
import React, { useEffect, useState } from "react";
import { useCategoryContext } from "@/context/category";
import {
  Search,
  Package,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  CheckSquare,
  Square,
  Plus,
} from "lucide-react";

const SellerSelectProducts = ({ fetchProduct }) => {
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const { categories, fetchCategories } = useCategoryContext();

 const addSellerProducts = async (productIds) => {
  try {
    const res = await fetch(`/api/Seller/product`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ productIds }),
    });

    if (!res.ok) {
      console.error("Add Seller Products API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Add Seller Products API returned HTML");
      return null;
    }

    return JSON.parse(text) || null;
  } catch (error) {
    console.error("Add Seller Products API Error:", error.message);
    return null;
  }
};

const getProducts = async ({
  category,
  search,
  subcategory,
  brand,
  status = "active",
  page = 1,
  limit = 10,
}) => {
  try {
    const queryParams = new URLSearchParams();
    if (category) queryParams.append("category", category);
    if (brand) queryParams.append("brand", brand);
    if (status) queryParams.append("status", status);
    if (subcategory) queryParams.append("subcategory", subcategory);
    if (search) queryParams.append("search", search);
    queryParams.append("page", page);
    queryParams.append("limit", limit);

    const res = await fetch(
      `/api/Seller/product/all?${queryParams.toString()}`,
      {
        credentials: "include",
      },
    );

    if (!res.ok) {
      console.error("Seller Available Products API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Seller Products API returned HTML");
      return null;
    }

    const json = JSON.parse(text);

    return {
      products: json?.products || [],
      pagination: json?.pagination || {},
    };
  } catch (error) {
    console.error("Seller Products API Error:", error.message);
    return null;
  }
};

  useEffect(() => {
    fetchCategories();
  }, []);

  

  const loadProducts = async () => {
    const res = await getProducts({
      category,
      search,
      page,
      limit: 10,
    });
    if (res?.products) {
      setProducts(res.products);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [category, search, page]);

  const toggleProduct = (id) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    const allIds = products.map((p) => p.id);
    const allSelected = allIds.every((id) => selectedProducts.includes(id));
    if (allSelected) {
      setSelectedProducts((prev) => prev.filter((id) => !allIds.includes(id)));
    } else {
      setSelectedProducts((prev) => [...new Set([...prev, ...allIds])]);
    }
  };

  const handleAddProducts = async () => {
    if (selectedProducts.length === 0) {
      alert("Please select at least one product");
      return;
    }
    const res = await addSellerProducts(selectedProducts);
    if (res) {
      alert("Products added successfully");
      setSelectedProducts([]);
    } else {
      alert("Failed to add products");
    }
  };

  const allOnPageSelected =
    products.length > 0 &&
    products.every((p) => selectedProducts.includes(p.id));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto px-4 py-6">

        {/* Header Card */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg mb-6">
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Select Products
            </h1>
            <p className="text-gray-600">
              Browse and add products to your shop
            </p>
          </div>

          {/* Filters Bar */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-wrap gap-4 items-center">

              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search product..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">

          {/* Gradient Table Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              All Products
            </h2>

            {selectedProducts.length > 0 && (
              <button
                onClick={handleAddProducts}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Selected ({selectedProducts.length})
              </button>
            )}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 w-10">
                    <button onClick={toggleAll} className="text-gray-400 hover:text-blue-600 transition-colors">
                      {allOnPageSelected
                        ? <CheckSquare className="w-4 h-4 text-blue-600" />
                        : <Square className="w-4 h-4" />}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                      No products found
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const isSelected = selectedProducts.includes(product.id);
                    return (
                      <tr
                        key={product.id}
                        className={`hover:bg-gray-50 transition-colors cursor-pointer ${isSelected ? "bg-blue-50" : ""}`}
                        onClick={() => toggleProduct(product.id)}
                      >
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => toggleProduct(product.id)}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            {isSelected
                              ? <CheckSquare className="w-4 h-4 text-blue-600" />
                              : <Square className="w-4 h-4" />}
                          </button>
                        </td>

                        <td className="px-3 py-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full overflow-hidden flex items-center justify-center">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-blue-600" />
                            )}
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <div className="text-sm font-medium text-gray-900">{product.title}</div>
                          <div className="text-xs text-gray-500">ID: #{product.id}</div>
                        </td>

                        <td className="px-3 py-3">
                          <div className="text-sm font-bold text-gray-900">
                            ₹{product.units?.[0]?.price}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">Page {page}</div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className="px-3 py-1 border rounded-md text-sm bg-blue-600 text-white border-blue-600">
                  {page}
                </span>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={products.length < 10}
                  className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SellerSelectProducts;