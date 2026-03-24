// models/District.js
import mongoose from "mongoose";

const DistrictSchema = new mongoose.Schema(
  {
    stateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "State",
      required: true,
    },

    name: {
      type: String,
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

DistrictSchema.index({ stateId: 1 });
DistrictSchema.index({ name: 1 });

export default mongoose.models.District ||
  mongoose.model("District", DistrictSchema);
