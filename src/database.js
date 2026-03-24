import mongoose from "mongoose";

export const connectDb = async () => {
  try {
    await mongoose.connect(process.env.URL, {
      dbName: "Apnaservice",
    });
    console.log("Mongodb connected");
  } catch (error) {
    console.log(error);
  }
}; 