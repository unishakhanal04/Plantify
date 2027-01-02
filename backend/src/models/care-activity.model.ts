import mongoose, { Schema } from "mongoose";
import { ICareActivity } from "../types/care-activity.type";
import { CARE_KINDS } from "../types/plant.type";

const careActivitySchema = new Schema<ICareActivity>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    plant: { type: Schema.Types.ObjectId, ref: "Plant", required: true, index: true },
    kind: { type: String, enum: CARE_KINDS, required: true },
    completedAt: { type: Date, required: true },
    waterMl: { type: Number, min: 1 },
  },
  { timestamps: true }
);

careActivitySchema.index({ user: 1, plant: 1, completedAt: -1 });

export const CareActivityModel = mongoose.model<ICareActivity>("CareActivity", careActivitySchema);
