import { apiFetch } from "./api-client";

export const newsletterService = {
  subscribe(email: string) {
    return apiFetch<{ email: string }>("/api/v1/newsletter/subscribe", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
};
