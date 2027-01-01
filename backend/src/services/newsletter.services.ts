import { NewsletterRepository } from "../repositories/newsletter.repository";
import { SubscriberQuery } from "../types/newsletter.type";
import { isDuplicateKeyError } from "../utils/mongo.util";

export const NewsletterService = {
  /** Joining twice is not an error, and the answer does not show who is already on the list. */
  async subscribe(email: string) {
    try {
      await NewsletterRepository.create(email);
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
    return { email };
  },

  async getSubscribers(query: SubscriberQuery) {
    const { items, total } = await NewsletterRepository.findAll(query);
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },
};
