import { PlantCareGuideModel } from "../models/plant-care-guide.model";

export const PlantCareGuideRepository = {
  async findPublishedBySlug(productSlug: string) {
    return PlantCareGuideModel.findOne({ productSlug, published: true }).lean();
  },
};
