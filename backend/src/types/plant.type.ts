import { Types } from "mongoose";

export const CARE_KINDS = ["water", "mist", "rotate"] as const;
export type CareKind = (typeof CARE_KINDS)[number];

export interface ICareTask {
  kind: CareKind;
  everyDays: number;
  /** Missing until the task is done for the first time. */
  lastDoneAt?: Date;
}

/** A plant the customer looks after at home, not a product in the shop. */
export interface IPlant {
  user: Types.ObjectId;
  productSlug?: string;
  nickname?: string;
  name: string;
  image?: string;
  room: string;
  light: string;
  waterMl: number;
  tasks: ICareTask[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreatePlantDTO {
  productSlug?: string;
  nickname?: string;
  name: string;
  room: string;
  light: string;
  waterMl: number;
  waterEveryDays: number;
  lastWateredAt: Date;
  mist: boolean;
  rotate: boolean;
}

export type UpdatePlantDTO = CreatePlantDTO;
