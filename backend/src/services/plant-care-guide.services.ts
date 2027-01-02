import { HttpException } from "../exceptions/http-exception";
import { PlantCareGuideRepository } from "../repositories/plant-care-guide.repository";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const PlantCareGuideService = {
  async getPublishedBySlug(rawSlug: string) {
    const productSlug = rawSlug.trim().toLowerCase();
    if (!SLUG_PATTERN.test(productSlug)) throw new HttpException(400, "Invalid product slug.");
    const guide = await PlantCareGuideRepository.findPublishedBySlug(productSlug);
    if (!guide) throw new HttpException(404, "No published care guide is available for this plant.");
    return guide;
  },
};
