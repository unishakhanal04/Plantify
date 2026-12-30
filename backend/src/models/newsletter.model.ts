import mongoose, { Schema } from "mongoose";
import { INewsletterSubscriber } from "../types/newsletter.type";

const newsletterSchema = new Schema<INewsletterSubscriber>(
  { email: { type: String, required: true, unique: true, lowercase: true, trim: true } },
  { timestamps: true }
);

export const NewsletterModel = mongoose.model<INewsletterSubscriber>("Newsletter", newsletterSchema);
