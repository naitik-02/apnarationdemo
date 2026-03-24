import mongoose from "mongoose";

const SellerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: true,
    unique: true,
  },
  storeName: {
    type: String,
    required: true,
    trim: true,
  },
  storeAddress: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    trim: true,
  },
  postoffice: {
    type: String,
    trim: true,
  },
  district: {
    type: String,
    trim: true,
  },
  state: {
    type: String,
    trim: true,
  },
  pincode: {
    type: String,
    trim: true,
  },

  location: {
    type: {
      type: String,
      enum: ["Point"],
    },
    coordinates: {
      type: [Number],
    },
  },

  kyc: {
    panCard_No: {
      type: String,
    },
    panCard_Image: {
      type: [String],
      default: [],
    },

    aadhaarCard_No: {
      type: String,
    },
    aadhaarCard_Image: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
  },

  storeStatus: {
    type: String,
    enum: ["open", "closed"],
    default: "closed",
  },

  createdAt: { type: Date, default: Date.now },
});

SellerSchema.index({ location: "2dsphere" });

const Seller = mongoose.models.Seller || mongoose.model("Seller", SellerSchema);
export default Seller;
