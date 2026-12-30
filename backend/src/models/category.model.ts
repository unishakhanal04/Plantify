import mongoose, { Schema } from "mongoose";
import { ICategory } from "../types/category.type";

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const CategoryModel = mongoose.model<ICategory>("Category", categorySchema);
