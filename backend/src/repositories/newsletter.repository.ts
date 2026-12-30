import { NewsletterModel } from "../models/newsletter.model";

export const NewsletterRepository = {
  async create(email: string) {
    return await NewsletterModel.create({ email });
  },
};
