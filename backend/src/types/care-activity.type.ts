import { Types } from "mongoose";
import { CareKind } from "./plant.type";

export interface ICareActivity {
  user: Types.ObjectId;
  plant: Types.ObjectId;
  kind: CareKind;
  completedAt: Date;
  waterMl?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CareActivitySummary {
  timezone: string;
  from: string;
  to: string;
  total: number;
  byKind: { water: number; mist: number; rotate: number };
  byDate: { date: string; total: number; water: number; mist: number; rotate: number }[];
  byPlant: { plantId: string; total: number; water: number; mist: number; rotate: number }[];
  oldestRecordedAt?: Date;
  totalRecordsIncluded: number;
}
