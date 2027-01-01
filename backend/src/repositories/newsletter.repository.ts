import { NewsletterModel } from "../models/newsletter.model";
import { SubscriberQuery } from "../types/newsletter.type";
import { escapeRegex } from "../utils/mongo.util";

export const NewsletterRepository = {
  async create(email: string) {
    return await NewsletterModel.create({ email });
  },

  async findAll({ page, limit, search }: SubscriberQuery) {
    const query = search ? { email: { $regex: escapeRegex(search), $options: "i" } } : {};
    const [items, total] = await Promise.all([
      NewsletterModel.find(query).select("email createdAt").sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      NewsletterModel.countDocuments(query),
    ]);
    return { items, total };
  },
};
