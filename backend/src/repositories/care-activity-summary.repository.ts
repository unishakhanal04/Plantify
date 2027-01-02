import { Types } from "mongoose";
import { CareActivityModel } from "../models/care-activity.model";
import { CareActivitySummary } from "../types/care-activity.type";

export const CareActivitySummaryRepository = {
  async summarize(user: string, from: Date, toExclusive: Date, fromKey: string, toKey: string, timezone: string): Promise<CareActivitySummary> {
    const [result] = await CareActivityModel.aggregate([
      { $match: { user: new Types.ObjectId(user), completedAt: { $gte: from, $lt: toExclusive } } },
      { $facet: {
        totals: [{ $group: { _id: null, total: { $sum: 1 }, water: { $sum: { $cond: [{ $eq: ["$kind", "water"] }, 1, 0] } }, mist: { $sum: { $cond: [{ $eq: ["$kind", "mist"] }, 1, 0] } }, rotate: { $sum: { $cond: [{ $eq: ["$kind", "rotate"] }, 1, 0] } }, oldest: { $min: "$completedAt" } } }],
        dates: [{ $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$completedAt", timezone } }, total: { $sum: 1 }, water: { $sum: { $cond: [{ $eq: ["$kind", "water"] }, 1, 0] } }, mist: { $sum: { $cond: [{ $eq: ["$kind", "mist"] }, 1, 0] } }, rotate: { $sum: { $cond: [{ $eq: ["$kind", "rotate"] }, 1, 0] } } } }, { $sort: { _id: 1 } }],
        plants: [{ $group: { _id: "$plant", total: { $sum: 1 }, water: { $sum: { $cond: [{ $eq: ["$kind", "water"] }, 1, 0] } }, mist: { $sum: { $cond: [{ $eq: ["$kind", "mist"] }, 1, 0] } }, rotate: { $sum: { $cond: [{ $eq: ["$kind", "rotate"] }, 1, 0] } } } }, { $sort: { total: -1 } }],
      } },
    ]);
    const totals = result?.totals?.[0] ?? { total: 0, water: 0, mist: 0, rotate: 0 };
    return { timezone, from: fromKey, to: toKey, total: totals.total ?? 0, byKind: { water: totals.water ?? 0, mist: totals.mist ?? 0, rotate: totals.rotate ?? 0 }, byDate: (result?.dates ?? []).map((item: { _id: string; total: number; water: number; mist: number; rotate: number }) => ({ date: item._id, total: item.total, water: item.water, mist: item.mist, rotate: item.rotate })), byPlant: (result?.plants ?? []).map((item: { _id: Types.ObjectId; total: number; water: number; mist: number; rotate: number }) => ({ plantId: item._id.toString(), total: item.total, water: item.water, mist: item.mist, rotate: item.rotate })), oldestRecordedAt: totals.oldest, totalRecordsIncluded: totals.total ?? 0 };
  },
};
