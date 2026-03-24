import mongoose from "mongoose";

const deliveryPartnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    isPhoneVerified: { type: Boolean, default: false },
    registrationStep: { type: Number, default: 1, min: 1, max: 10 },
    registrationComplete: { type: Boolean, default: false },
    isOnline: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: false,
    },

    country: {
      type: String,
      default: "India",
    },

    state: {
      type: String,
    },
    district: {
      type: String,
    },
    postoffice: {
      type: String,
    },

    pincode: {
      type: String,
    },

    activeOrders: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
      },
    ],

    vehicleType: {
      type: String,
      enum: ["motorcycle", "bicycle", "electric-scooter", "none"],
    },
    workType: { type: String, enum: ["full-time", "part-time"] },
    aadharNumber: String,
    aadharVerified: { type: Boolean, default: false },
    panNumber: String,
    panName: String,
    panDob: Date,
    gender: { type: String, enum: ["male", "female", "other"] },
    fatherName: String,
    panPhoto: String,
    evDetails: {
      vehicleType: {
        type: String,
        enum: ["with-number-plate", "without-number-plate"],
      },
      ownership: { type: String, enum: ["owned", "rented"] },
      purchaseProof: String,
      numberPlate: String,
    },

    motorcycleDetails: {
      vehicleNumber: String,
      rcPhoto: String,
      ownership: { type: String, enum: ["owned", "rented"] },
      drivingLicense: String,
    },

    status: {
      type: String,
      enum: ["pending", "under-review", "approved", "rejected", "blocked"],
      default: "pending",
    },

    currentLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
      },
      lastUpdated: Date,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    completedOrders: {
      type: Number,
      default: 0,
    },

    totalEarning: {
      type: Number,
      default: 0,
    },

    verified: {
      phone: { type: Boolean, default: false },
      aadhar: { type: Boolean, default: false },
      pan: { type: Boolean, default: false },
      bank: { type: Boolean, default: false },
      vehicle: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

deliveryPartnerSchema.index({
  currentLocation: "2dsphere",
});
export default mongoose.models.DeliveryPartner ||
  mongoose.model("DeliveryPartner", deliveryPartnerSchema);
