import { Types } from "mongoose";

export interface IPlantCareProblem {
  title: string;
  symptoms: string;
  possibleCauses: string;
  recommendedActions: string;
}

export interface IPlantCareSource {
  title: string;
  url: string;
}

export interface IPlantCareGuide {
  _id?: Types.ObjectId;
  productSlug: string;
  watering?: string;
  light?: string;
  humidity?: string;
  temperature?: string;
  soil?: string;
  fertiliser?: string;
  pruning?: string;
  repotting?: string;
  propagation?: string;
  commonProblems: IPlantCareProblem[];
  toxicity?: string;
  seasonalAdvice: string[];
  sourceReferences: IPlantCareSource[];
  lastReviewedAt: Date;
  published: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
