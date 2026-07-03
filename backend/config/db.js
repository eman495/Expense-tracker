
import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    console.log("Trying to connect...");

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not set. Add it to your .env file.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("DB CONNECTED");
  } catch (error) {
    console.log("FULL ERROR:");
    console.log(error);
  }
};