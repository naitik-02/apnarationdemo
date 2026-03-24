import React from "react";
import { Tag } from "lucide-react";

const CategorySection = ({
  category,
  setCategory,
  subcategory,
  setSubcategory,
  categories,
  subcategories,
  tag,
  setTag,
}) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center gap-3">
          <Tag className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-medium text-gray-900">Category & Tags</h2>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Subcategory */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subcategory
          </label>
          <select
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            disabled={!category}
            className="w-full px-3 py-2 border border-gray-300 rounded-md disabled:bg-gray-100 focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Subcategory</option>
            {subcategories
              .filter((sub) => sub.categoryId ==category)
              .map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Tags
          </label>

          <div className="relative">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="eg: electronics, mobile, accessories"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Use commas ( , ) to separate tags
          </p>
        </div>
      </div>
    </div>
  );
};

export default CategorySection;
