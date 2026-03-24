// models/Pincode.js
import mongoose from "mongoose";

const PincodeSchema = new mongoose.Schema(
  {
    postOfficeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PostOffice",
      required: true,
    },

    code: {
      type: String, // 6-digit pincode
      required: true,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Indexes (performance + uniqueness)
PincodeSchema.index({ postOfficeId: 1 });
PincodeSchema.index({ code: 1 });

export default mongoose.models.Pincode ||
  mongoose.model("Pincode", PincodeSchema);
