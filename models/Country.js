import mongoose from "mongoose";

const CountrySchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String }, 
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Country ||
  mongoose.model("Country", CountrySchema);
