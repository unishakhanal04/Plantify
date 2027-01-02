import mongoose, { Schema } from "mongoose";
import { CARE_KINDS, ICareTask, IPlant } from "../types/plant.type";

const careTaskSchema = new Schema<ICareTask>(
  {
    kind: { type: String, enum: CARE_KINDS, required: true },
    everyDays: { type: Number, required: true, min: 1, max: 90 },
    lastDoneAt: { type: Date },
  },
  { _id: false }
);

const plantSchema = new Schema<IPlant>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productSlug: { type: String, trim: true },
    nickname: { type: String, trim: true, maxlength: 40 },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    image: { type: String, trim: true },
    room: { type: String, required: true, trim: true, maxlength: 40 },
    light: { type: String, required: true, trim: true, maxlength: 40 },
    waterMl: { type: Number, required: true, min: 10, max: 5000 },
    tasks: { type: [careTaskSchema], required: true },
  },
  { timestamps: true }
);

export const PlantModel = mongoose.model<IPlant>("Plant", plantSchema);
