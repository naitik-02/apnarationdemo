"use client";

import React, { useEffect, useState } from "react";
import { useCategoryContext } from "@/context/category";
import {
  Search,
  Package,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Tag,
  ShoppingBag,
  CheckSquare,
  Square,
} from "lucide-react";

const SellerMyProducts = () => {
  const { categories, fetchCategories } = useCategoryContext();

  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  useEffect(() => {
    fetchCategories();
  }, []);


const getSellerProducts = async ({
  category,
  search,
  page = 1,
  limit = 10,
}) => {
  try {
    const queryParams = new URLSearchParams();
    if (category) queryParams.append("category", category);
    if (search) queryParams.append("search", search);
    queryParams.append("page", page);
    queryParams.append("limit", limit);
    const res = await fetch(`/api/Seller/product?${queryParams.toString()}`, {
      credentials: "include",
    });
    const json = await res.json();
    return {
      products: json?.products || [],
      pagination: json?.pagination || {},
    };
  } catch (error) {
    console.error(error);
    return null;
  }
};


const removeSellerProduct = async (productId) => {
  try {
    const res = await fetch(`/api/Seller/product`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ productId }),
    });

    if (!res.ok) {
      console.error("Remove Seller Product API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Remove Seller Product API returned HTML");
      return null;
    }

    return JSON.parse(text) || null;
  } catch (error) {
    console.error("Remove Seller Product API Error:", error.message);
    return null;
  }
};

  const loadProducts = async () => {
    const res = await getSellerProducts({
      category,
      search,
      page,
      limit: 10,
    });

    if (res) {
      setProducts(res.products);
      setPagination(res.pagination);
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
    const allIds = products.map((p) => p.product.id);
    const allSelected = allIds.every((id) => selectedProducts.includes(id));
    if (allSelected) {
      setSelectedProducts((prev) => prev.filter((id) => !allIds.includes(id)));
    } else {
      setSelectedProducts((prev) => [...new Set([...prev, ...allIds])]);
    }
  };

  const removeSelected = async () => {
    if (!confirm("Remove selected products?")) return;
    for (let id of selectedProducts) {
      await removeSellerProduct(id);
    }
    setSelectedProducts([]);
    loadProducts();
  };

  const allOnPageSelected =
    products.length > 0 &&
    products.every((p) => selectedProducts.includes(p.product.id));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto px-4 py-6">

        
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg mb-6">
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              My Shop Products
            </h1>
            <p className="text-gray-600">
              Manage and organise the products listed in your shop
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
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <div className="text-sm text-gray-600">
                Total: {pagination.total || 0} products
              </div>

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
                onClick={removeSelected}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Remove Selected ({selectedProducts.length})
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
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                      No products found
                    </td>
                  </tr>
                ) : (
                  products.map((item) => {
                    const isSelected = selectedProducts.includes(item.product.id);
                    return (
                      <tr
                        key={item.product.id}
                        className={`hover:bg-gray-50 transition-colors ${isSelected ? "bg-blue-50" : ""}`}
                      >
                        <td className="px-4 py-3">
                          <button
                            onClick={() => toggleProduct(item.product.id)}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            {isSelected
                              ? <CheckSquare className="w-4 h-4 text-blue-600" />
                              : <Square className="w-4 h-4" />}
                          </button>
                        </td>

                        <td className="px-3 py-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full overflow-hidden flex items-center justify-center">
                            {item.product.images?.[0] ? (
                              <img
                                src={item.product.images[0]}
                                alt={item.product.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-blue-600" />
                            )}
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <div className="text-sm font-medium text-gray-900">{item.product.title}</div>
                          <div className="text-xs text-gray-500">ID: #{item.product.id}</div>
                        </td>

                        <td className="px-3 py-3">
                          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800">
                            <Tag className="w-3 h-3" />
                            {item.product.category?.name}
                          </span>
                        </td>

                        <td className="px-3 py-3">
                          <div className="text-sm font-bold text-gray-900">
                            ₹{item.product.units?.[0]?.price}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing page {page} of {pagination.totalPages} ({pagination.total} total products)
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>

                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pg;
                    if (pagination.totalPages <= 5) pg = i + 1;
                    else if (page <= 3) pg = i + 1;
                    else if (page >= pagination.totalPages - 2) pg = pagination.totalPages - 4 + i;
                    else pg = page - 2 + i;

                    return (
                      <button
                        key={pg}
                        onClick={() => setPage(pg)}
                        className={`px-3 py-1 border rounded-md text-sm ${
                          page === pg
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {pg}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    disabled={page === pagination.totalPages}
                    className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SellerMyProducts;