import mongoose, { Schema } from "mongoose";
import { IProduct } from "../types/product.type";

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true, lowercase: true, index: true },
    image: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sold: { type: Number, min: 0, default: 0 },
    featured: { type: Boolean, default: false },
    light: { type: String, trim: true },
    water: { type: String, trim: true },
    petSafe: { type: Boolean },
  },
  { timestamps: true }
);

export const ProductModel = mongoose.model<IProduct>("Product", productSchema);
