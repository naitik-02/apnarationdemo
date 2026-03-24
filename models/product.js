import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },

    units: [
      {
        unit: { type: String, required: true },
        price: { type: Number, required: true },
        discount: { type: Number, default: 0 },
        finalPrice: { type: Number, required: true },
      },
    ],

    shelfLife: {
      type: String,
      default: "",
    },

    stock: {
      type: Number,
      default: 0,
    },

    sold: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      default: "active",
      enum: ["active", "deactive"],
    },

    returnPolicy: {
      returnable: { type: Boolean, default: false },
      notes: { type: String, default: "No Return Policy" },
    },

    fssaiLicense: {
      type: String,
      default: "",
    },

    countryOfOrigin: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },
    features: {
      type: String,
      default: "",
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    subcategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subcategory",
      required: true,
    },

    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Brand",
      required: true,
    },

    tag: {
      type: [String],
      default: [],
    },

    views: {
      type: Number,
      default: 0,
    },

    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },

    isTrending: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewLaunch: { type: Boolean, default: false },
    isSuperSaver: { type: Boolean, default: false },
    totalSold: { type: Number, default: 0 },

    images: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);
export default Product;
