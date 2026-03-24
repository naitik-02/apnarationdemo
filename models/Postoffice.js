// models/PostOffice.js
import mongoose from "mongoose";

const PostOfficeSchema = new mongoose.Schema(
  {
    districtId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "District",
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

// Indexes (Performance)
PostOfficeSchema.index({ districtId: 1 });
PostOfficeSchema.index({ name: 1 });

export default mongoose.models.PostOffice ||
  mongoose.model("PostOffice", PostOfficeSchema);
