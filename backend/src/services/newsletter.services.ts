import { HttpException } from "../exceptions/http-exception";
import { NewsletterRepository } from "../repositories/newsletter.repository";
import { isDuplicateKeyError } from "../utils/mongo.util";

export const NewsletterService = {
  async subscribe(email: string) {
    try {
      const subscriber = await NewsletterRepository.create(email);
      return { email: subscriber.email };
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new HttpException(409, "This email is already subscribed.");
      }
      throw error;
    }
  },
};
