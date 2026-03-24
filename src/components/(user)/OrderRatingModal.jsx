
"use client";

import { useState } from "react";
import axios from "axios";
import { X, Star, Truck, Package, Upload } from "lucide-react";

const OrderRatingModal = ({ isOpen, onClose, order, onSuccess }) => {
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [deliveryComment, setDeliveryComment] = useState("");
  const [productRatings, setProductRatings] = useState({});
  const [loading, setLoading] = useState(false);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [hoveredProductStar, setHoveredProductStar] = useState({});

  const handleProductChange = (productId, field, value) => {
    setProductRatings((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [field]: value,
      },
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("deliveryRating", deliveryRating);
      formData.append("deliveryComment", deliveryComment);

      order.items.forEach((item, index) => {
        const ratingData = productRatings[item.productId.id];
        if (!ratingData?.rating) return;

        formData.append(
          `productRatings[${index}][productId]`,
          item.productId.id,
        );
        formData.append(`productRatings[${index}][rating]`, ratingData.rating);
        formData.append(
          `productRatings[${index}][comment]`,
          ratingData.comment || "",
        );

        if (ratingData.image) {
          formData.append(`productRatings[${index}][image]`, ratingData.image);
        }
      });

      await axios.post(`/api/User/order/rating/${order.id}`, formData);

      alert("Rating submitted successfully");
      
      // Reset form
      setDeliveryRating(0);
      setDeliveryComment("");
      setProductRatings({});
      
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      alert(err?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const getRatingText = (rating) => {
    const texts = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];
    return texts[rating] || "";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-300">
        {/* Header with Gradient */}
        <div className="relative bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-1">Rate Your Experience</h2>
              <p className="text-blue-100 text-sm">Help us serve you better</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-all duration-200 hover:rotate-90"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400"></div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Delivery Rating Card */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-600 rounded-xl">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Delivery Experience</h3>
                <p className="text-sm text-gray-600">Rate our delivery service</p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 my-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setDeliveryRating(star)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(0)}
                  className="transition-all duration-200 hover:scale-125 active:scale-110"
                >
                  <Star
                    className={`w-10 h-10 transition-all duration-200 ${
                      star <= (hoveredStar || deliveryRating)
                        ? "fill-yellow-400 stroke-yellow-500"
                        : "stroke-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>

            {deliveryRating > 0 && (
              <div className="text-center mb-4 animate-in slide-in-from-bottom duration-300">
                <span className="inline-block bg-white px-4 py-2 rounded-full text-sm font-semibold text-blue-700 shadow-sm">
                  {getRatingText(deliveryRating)}
                </span>
              </div>
            )}

            <textarea
              placeholder="Share your delivery experience... (optional)"
              className="w-full border-2 border-gray-200 rounded-xl p-4 min-h-[100px] focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 resize-none"
              value={deliveryComment}
              onChange={(e) => setDeliveryComment(e.target.value)}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <Package className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg">Rate Products</h3>
            </div>

            {order.items.map((item, index) => (
              <div
                key={item.productId.id}
                className="bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-start gap-4 mb-4">
                  {item.productId?.images?.[0] && (
                    <img
                      src={item.productId.images[0]}
                      alt={item.productId.title}
                      className="w-20 h-20 object-cover rounded-lg border-2 border-gray-100"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">{item.productId.title}</h4>
                    <p className="text-sm text-gray-500">Item #{index + 1}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() =>
                        handleProductChange(item.productId.id, "rating", star)
                      }
                      onMouseEnter={() =>
                        setHoveredProductStar({ ...hoveredProductStar, [item.productId.id]: star })
                      }
                      onMouseLeave={() =>
                        setHoveredProductStar({ ...hoveredProductStar, [item.productId.id]: 0 })
                      }
                      className="transition-all duration-200 hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 transition-all duration-200 ${
                          star <= (hoveredProductStar[item.productId.id] || productRatings[item.productId.id]?.rating || 0)
                            ? "fill-yellow-400 stroke-yellow-500"
                            : "stroke-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  placeholder="Tell us about this product... (optional)"
                  className="w-full border-2 border-gray-200 rounded-lg p-3 min-h-[70px] focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200 text-sm resize-none mb-3"
                  value={productRatings[item.productId.id]?.comment || ""}
                  onChange={(e) =>
                    handleProductChange(
                      item.productId.id,
                      "comment",
                      e.target.value,
                    )
                  }
                />

                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    id={`file-${item.productId.id}`}
                    className="hidden"
                    onChange={(e) =>
                      handleProductChange(
                        item.productId.id,
                        "image",
                        e.target.files[0],
                      )
                    }
                  />
                  <label
                    htmlFor={`file-${item.productId.id}`}
                    className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition-all duration-200 cursor-pointer group"
                  >
                    <Upload className="w-4 h-4 text-gray-500 group-hover:text-indigo-600 transition-colors" />
                    <span className="text-sm text-gray-600 group-hover:text-indigo-700 font-medium">
                      {productRatings[item.productId.id]?.image
                        ? productRatings[item.productId.id].image.name
                        : "Upload product image (optional)"}
                    </span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer with Gradient */}
        <div className="p-6 bg-gradient-to-r from-gray-50 to-blue-50 border-t-2 border-gray-200">
          <button
            disabled={loading || deliveryRating === 0}
            onClick={handleSubmit}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl disabled:shadow-none transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Submitting...
              </span>
            ) : (
              "Submit Rating"
            )}
          </button>
          {deliveryRating === 0 && (
            <p className="text-center text-sm text-gray-500 mt-3">
              Please rate the delivery experience to continue
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderRatingModal;