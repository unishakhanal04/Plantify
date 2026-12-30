import mongoose from "mongoose";
import { CONSTANTS } from "../config/constant";

export const connectDB = async (): Promise<void> => {
  await mongoose.connect(CONSTANTS.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  console.log("MongoDB connected");
};
