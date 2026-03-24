import mongoose from "mongoose";

/* SECTION 2 – Social Links */
const SocialSchema = new mongoose.Schema({
  platform: String,
  url: String,
  isActive: { type: Boolean, default: true },
});

const CategorySchema = new mongoose.Schema({
  title: String,
  url: String,
  order: Number,
  isActive: { type: Boolean, default: true },
});


const AppDownloadSchema = new mongoose.Schema({
  platform: {
    type: String, 
   
  },

  image: {
    type: String, 
   
  },

  url: {
    type: String, // store link
   
  },

  isActive: {
    type: Boolean,
   
  },
});

const FooterContentSchema = new mongoose.Schema(
  {
    /* SECTION 1 */
    section1: {
      isActive: { type: Boolean, default: true },
      logo: String,
      description: String,
      shortDescription: String,
    },

    /* SECTION 2 */
    section2: {
      isActive: { type: Boolean, default: true },
      socials: [SocialSchema],
    },

    /* SECTION 3 */
    section3: {
      isActive: { type: Boolean, default: true },
      categories: [CategorySchema],
    },

    /* SECTION 4 – BOTTOM */
    section4: {
      isActive: { type: Boolean, default: true },

      copyrightText: String,

      text2: String,

      appDownloads: [AppDownloadSchema], // 🔥 UPDATED
    },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.FooterContent ||
  mongoose.model("FooterContent", FooterContentSchema);