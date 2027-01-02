import { NextFunction, Request, Response } from "express";
import { PlantCareGuideService } from "../services/plant-care-guide.services";
import { sendSuccess } from "../utils/apihelper.util";

export const getPublishedCareGuide = async (req: Request, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await PlantCareGuideService.getPublishedBySlug(String(req.params.productSlug)), "Care guide retrieved successfully");
  } catch (err) {
    next(err);
  }
};
