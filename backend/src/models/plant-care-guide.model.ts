import mongoose, { Schema } from "mongoose";
import { IPlantCareGuide, IPlantCareProblem, IPlantCareSource } from "../types/plant-care-guide.type";

const problemSchema = new Schema<IPlantCareProblem>({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  symptoms: { type: String, required: true, trim: true, maxlength: 500 },
  possibleCauses: { type: String, required: true, trim: true, maxlength: 500 },
  recommendedActions: { type: String, required: true, trim: true, maxlength: 700 },
}, { _id: false });

const sourceSchema = new Schema<IPlantCareSource>({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  url: { type: String, required: true, trim: true, maxlength: 500 },
}, { _id: false });

const plantCareGuideSchema = new Schema<IPlantCareGuide>({
  productSlug: { type: String, required: true, lowercase: true, trim: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  watering: { type: String, trim: true, maxlength: 500 },
  light: { type: String, trim: true, maxlength: 300 },
  humidity: { type: String, trim: true, maxlength: 300 },
  temperature: { type: String, trim: true, maxlength: 300 },
  soil: { type: String, trim: true, maxlength: 500 },
  fertiliser: { type: String, trim: true, maxlength: 500 },
  pruning: { type: String, trim: true, maxlength: 500 },
  repotting: { type: String, trim: true, maxlength: 500 },
  propagation: { type: String, trim: true, maxlength: 500 },
  commonProblems: { type: [problemSchema], default: [] },
  toxicity: { type: String, trim: true, maxlength: 500 },
  seasonalAdvice: { type: [String], default: [] },
  sourceReferences: { type: [sourceSchema], required: true, validate: { validator: (items: IPlantCareSource[]) => items.length > 0, message: "At least one source reference is required." } },
  lastReviewedAt: { type: Date, required: true },
  published: { type: Boolean, default: false, index: true },
}, { timestamps: true });

plantCareGuideSchema.index({ productSlug: 1 }, { unique: true });

export const PlantCareGuideModel = mongoose.model<IPlantCareGuide>("PlantCareGuide", plantCareGuideSchema);
