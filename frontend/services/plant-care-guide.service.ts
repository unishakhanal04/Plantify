import { apiFetch } from "./api-client";
import { PlantCareGuide } from "../types/plant-care-guide.types";
import { ApiError } from "./api-client";

const guideCache = new Map<string, PlantCareGuide | null>();

export const plantCareGuideService = {
  getByProductSlug: (productSlug: string, signal?: AbortSignal) =>
    apiFetch<PlantCareGuide>(`/api/v1/care-guides/${encodeURIComponent(productSlug)}`, { signal }),

  async getCachedByProductSlug(productSlug: string, signal?: AbortSignal): Promise<PlantCareGuide | null> {
    const cached = guideCache.get(productSlug);
    if (cached !== undefined) return cached;
    try {
      const guide = await this.getByProductSlug(productSlug, signal);
      guideCache.set(productSlug, guide);
      return guide;
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 404) {
        guideCache.set(productSlug, null);
        return null;
      }
      throw reason;
    }
  },
};
