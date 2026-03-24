// models/State.js
import mongoose from "mongoose";

const StateSchema = new mongoose.Schema(
  {
    countryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Country",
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

StateSchema.index({ countryId: 1 });
StateSchema.index({ name: 1 });

export default mongoose.models.State ||
  mongoose.model("State", StateSchema);
