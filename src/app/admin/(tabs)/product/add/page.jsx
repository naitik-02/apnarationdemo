"use client";
import React, { useEffect, useState } from "react";
import {
  Plus,
  X,
  Upload,
  DollarSign,
  Camera,
  FileText,
  RotateCcw,
} from "lucide-react";
import "react-quill-new/dist/quill.snow.css";

import BasicInformation from "@/components/(admin)/(product)/BasicInformation";
import CategorySection from "@/components/(admin)/(product)/CategorySection";
import { useCategoryContext } from "@/context/category";
import { useSubcategoryContext } from "@/context/subcategory";
import { useProductContext } from "@/context/product";
import { useBrandContext } from "@/context/brand";

const AddProductPage = () => {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [brand, setBrand] = useState("");
  const [stock, setStock] = useState(10);
  const [tag, setTag] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [timeUnit, setTimeUnit] = useState("min");
  const [isTrending, setIsTrending] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewLaunch, setIsNewLaunch] = useState(false);
  const [isSuperSaver, setIsSuperSaver] = useState(false);
  const [description, setDescription] = useState("");
  const [features, setFeatures] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [units, setUnits] = useState([
    { unit: "", price: "", discount: "", finalPrice: "" },
  ]);
  const [shelfLife, setShelfLife] = useState("");
  const [fssaiLicense, setFssaiLicense] = useState("");
  const [countryOfOrigin, setCountryOfOrigin] = useState("");
  const [returnable, setReturnable] = useState(false);
  const [returnNotes, setReturnNotes] = useState("No Return Policy");
  const [images, setImages] = useState([]);

  const { categories, fetchCategories } = useCategoryContext();
  const { subcategories, fetchSubcategories } = useSubcategoryContext();
  const { createProduct, btnLoading } = useProductContext();
  const { brands } = useBrandContext();

  let finalDeliveryTime = "";

  if (deliveryTime && Number(deliveryTime) > 0) {
    finalDeliveryTime = `${deliveryTime} ${timeUnit}`;
  }

  const { fetchBrands } = useBrandContext();

  useEffect(() => {
    fetchBrands();
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchSubcategories();
  }, []);

  const addUnit = () => {
    setUnits([...units, { unit: "", price: "", discount: "", finalPrice: "" }]);
  };

  const removeUnit = (index) => {
    setUnits(units.filter((_, i) => i !== index));
  };

  const updateUnit = (index, field, value) => {
    const newUnits = [...units];
    newUnits[index][field] = value;
    setUnits(newUnits);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const remainingSlots = 10 - images.length;
    const filesToAdd = files.slice(0, remainingSlots);

    filesToAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImages((prev) => [
          ...prev,
          {
            id: Date.now() + Math.random(),
            file: file,
            url: e.target.result,
            name: file.name,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (imageId) => {
    setImages(images.filter((img) => img.id !== imageId));
  };

  const resetForm = () => {
    setTitle("");
    setSlug("");
    setBrand("");
    (setDeliveryTime(""), setTag(""));
    setDescription("");
    setIsSuperSaver(false);
    setIsNewLaunch(false);
    setIsBestSeller(false);
    setIsTrending(false);
    setFeatures("");
    setCategory("");
    setSubcategory("");
    setUnits([{ unit: "", price: "", discount: "", finalPrice: "" }]);
    setShelfLife("");
    setFssaiLicense("");
    setCountryOfOrigin("");
    setReturnable(false);
    setReturnNotes("No Return Policy");
    setImages([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !category || !subcategory) {
      return alert("Please fill all required fields.");
    }

    const formData = new FormData();

    formData.append("title", title.trim());
    formData.append("slug", slug.trim());
    formData.append("brand", brand);
    formData.append("deliveryTime", finalDeliveryTime);
    formData.append("stock", stock);
    formData.append("description", description);
    formData.append("isTrending", String(isTrending));
    formData.append("isBestSeller", String(isBestSeller));
    formData.append("isNewLaunch", String(isNewLaunch));
    formData.append("isSuperSaver", String(isSuperSaver));
    formData.append("returnable", String(returnable));
    formData.append("features", features.trim());
    formData.append("tag", tag);
    formData.append("category", category);
    formData.append("subcategory", subcategory);
    formData.append("shelfLife", shelfLife.trim());
    formData.append("fssaiLicense", fssaiLicense.trim());
    formData.append("countryOfOrigin", countryOfOrigin.trim());
    formData.append("returnable", returnable);
    formData.append("returnNotes", returnNotes.trim());

    images.forEach((img) => {
      if (img.file) {
        formData.append("images", img.file);
      }
    });

    units.forEach((unit, index) => {
      formData.append(`units[${index}][unit]`, unit.unit);
      formData.append(`units[${index}][price]`, unit.price);
      formData.append(`units[${index}][discount]`, unit.discount);
      formData.append(`units[${index}][finalPrice]`, unit.finalPrice);
    });

    const result = await createProduct(formData);

    if (result?.success) {
      resetForm();
      // Optionally redirect to product list or show success message
      // router.push("/admin/product/all");
    }
  };

  const Checkbox = ({ label, checked, onChange }) => {
    return (
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <span className="text-sm font-medium text-gray-700">{label}</span>
      </label>
    );
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                Add New Product
              </h1>
              <p className="text-gray-600">
                Create a new product with all the necessary information
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-8">
            <BasicInformation
              title={title}
              slug={slug}
              brands={brands}
              brand={brand}
              description={description}
              features={features}
              setTitle={setTitle}
              setSlug={setSlug}
              setBrand={setBrand}
              setDescription={setDescription}
              setFeatures={setFeatures}
            />

            <CategorySection
              category={category}
              setCategory={setCategory}
              subcategory={subcategory}
              setSubcategory={setSubcategory}
              categories={categories}
              subcategories={subcategories}
              tag={tag}
              setTag={setTag}
            />

            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="border-b border-gray-200 p-6">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Pricing & Units
                  </h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {units.map((unit, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Unit
                        </label>
                        <input
                          type="text"
                          value={unit.unit}
                          onChange={(e) =>
                            updateUnit(index, "unit", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., 1kg, 500g"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Price (₹)
                        </label>
                        <input
                          type="number"
                          value={unit.price}
                          onChange={(e) =>
                            updateUnit(index, "price", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Discount (%)
                        </label>
                        <input
                          type="number"
                          value={unit.discount}
                          onChange={(e) =>
                            updateUnit(index, "discount", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="0"
                        />
                      </div>

                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Final Price (₹)
                          </label>
                          <input
                            type="number"
                            value={unit.finalPrice}
                            onChange={(e) =>
                              updateUnit(index, "finalPrice", e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="0.00"
                          />
                        </div>
                        {units.length > 1 && (
                          <button
                            onClick={() => removeUnit(index)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  onClick={addUnit}
                  className="w-full py-3 border border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-gray-600 hover:text-blue-600"
                >
                  <Plus className="w-4 h-4" />
                  Add Another Unit
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white border border-gray-200 rounded-md">
              <div className="border-b border-gray-200 p-2">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-gray-600" />
                  <h2 className="text-sm font-medium text-gray-900">
                    Product Images ({images.length}/10)
                  </h2>
                </div>
              </div>

              <div className="p-3 space-y-3">
                {images.length < 10 && (
                  <div className="border-2 border-dashed border-gray-300 rounded-md p-3 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <div className="flex flex-col items-center">
                        <div className="p-2 bg-gray-100 rounded-full mb-2">
                          <Upload className="w-4 h-4 text-gray-600" />
                        </div>
                        <p className="text-gray-600 text-sm mb-0.5">
                          Upload product images
                        </p>
                        <p className="text-xs text-gray-500">
                          PNG, JPG, GIF up to 10 images
                        </p>
                      </div>
                    </label>
                  </div>
                )}

                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {images.map((image) => (
                      <div key={image.id} className="relative group">
                        <img
                          src={image.url}
                          alt={image.name}
                          className="w-full h-16 object-cover rounded border border-gray-200 group-hover:border-blue-300 transition-colors"
                        />
                        <button
                          onClick={() => removeImage(image.id)}
                          className="absolute -top-1 -right-1 p-0.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="border-b border-gray-200 p-6">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Product Details
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Checkbox
                  label="Trending"
                  checked={isTrending}
                  onChange={() => setIsTrending(!isTrending)}
                />

                <Checkbox
                  label="Bestseller"
                  checked={isBestSeller}
                  onChange={() => setIsBestSeller(!isBestSeller)}
                />

                <Checkbox
                  label="New Launch"
                  checked={isNewLaunch}
                  onChange={() => setIsNewLaunch(!isNewLaunch)}
                />

                <Checkbox
                  label="Super Saver"
                  checked={isSuperSaver}
                  onChange={() => setIsSuperSaver(!isSuperSaver)}
                />
              </div>

              <div className="p-6 space-y-6">
                <div className="w-full max-w-sm">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Time
                  </label>
                  <div className="flex items-center border border-gray-300 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={deliveryTime}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d*$/.test(val)) {
                          setDeliveryTime(val === "" ? "" : parseInt(val));
                        }
                      }}
                      placeholder="Enter time"
                      className="w-full px-3 py-2 outline-none"
                    />
                    <select
                      value={timeUnit}
                      onChange={(e) => setTimeUnit(e.target.value)}
                      className="px-3 py-2 border-l border-gray-300 bg-gray-50 outline-none"
                    >
                      <option value="min">Min</option>
                      <option value="hr">Hr</option>
                    </select>
                  </div>
                </div>

                <div className="w-full max-w-sm">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock
                  </label>
                  <div className="flex items-center border border-gray-300 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={stock}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d*$/.test(val)) {
                          setStock(val === "" ? "" : parseInt(val));
                        }
                      }}
                      placeholder="stock"
                      className="w-full px-3 py-2 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shelf Life
                  </label>
                  <input
                    type="text"
                    value={shelfLife}
                    onChange={(e) => setShelfLife(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 12 months, 6 days"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    FSSAI License Number
                  </label>
                  <input
                    type="text"
                    value={fssaiLicense}
                    onChange={(e) => setFssaiLicense(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter FSSAI license number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country of Origin
                  </label>
                  <input
                    type="text"
                    value={countryOfOrigin}
                    onChange={(e) => setCountryOfOrigin(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter country of origin"
                  />
                </div>
              </div>
            </div>

            {/* Return Policy */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="border-b border-gray-200 p-6">
                <div className="flex items-center gap-3">
                  <RotateCcw className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Return Policy
                  </h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="returnable"
                    checked={returnable}
                    onChange={(e) => setReturnable(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label
                    htmlFor="returnable"
                    className="ml-3 text-sm font-medium text-gray-700"
                  >
                    Product is returnable
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Return Policy Notes
                  </label>
                  <textarea
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="Enter return policy details"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-8 bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex justify-end gap-4">
            <button
              onClick={resetForm}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md font-medium hover:bg-gray-50 transition-colors"
            >
              Reset Form
            </button>
            <button
              onClick={handleSubmit}
              disabled={btnLoading}
              className={`px-8 py-3 rounded-md font-medium transition-colors ${
                btnLoading
                  ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              {btnLoading ? "Creating..." : "Create Product"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddProductPage;
