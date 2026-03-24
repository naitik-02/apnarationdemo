import mongoose from "mongoose";

const productRatingSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },

    comment: {
      type: String,
      trim: true,
      default: "",
    },

    image: {
      type: String, 
      default: null,
    },
  },
  { _id: false }
);

const orderRatingSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    deliveryRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    deliveryComment: {
      type: String,
      trim: true,
      default: "",
    },

    productRatings: {
      type: [productRatingSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.models.OrderRating ||
  mongoose.model("OrderRating", orderRatingSchema);
