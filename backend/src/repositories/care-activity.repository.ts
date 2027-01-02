import { CareActivityModel } from "../models/care-activity.model";
import { CareKind } from "../types/plant.type";

export const CareActivityRepository = {
  async existsRecently(user: string, plant: string, kind: CareKind) {
    const recent = new Date(Date.now() - 10_000);
    return Boolean(await CareActivityModel.exists({ user, plant, kind, completedAt: { $gte: recent } }));
  },

  async create(user: string, plant: string, kind: CareKind, waterMl?: number) {
    return CareActivityModel.create({ user, plant, kind, completedAt: new Date(), ...(kind === "water" && waterMl ? { waterMl } : {}) });
  },

  async findByPlant(user: string, plant: string, limit = 50) {
    return CareActivityModel.find({ user, plant }).sort({ completedAt: -1 }).limit(limit).lean();
  },
};
