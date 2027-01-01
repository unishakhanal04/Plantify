export interface INewsletterSubscriber {
  email: string;
  createdAt?: Date;
}

export interface SubscriberQuery {
  page: number;
  limit: number;
  search?: string;
}
