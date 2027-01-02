import { NextFunction, Response } from "express";
import { AuthRequest } from "../middlewares/authorized.middleware";
import { CareActivityService } from "../services/care-activity.services";
import { sendSuccess } from "../utils/apihelper.util";

export const getCareActivitySummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const from = typeof req.query.from === "string" ? req.query.from : "";
    const to = typeof req.query.to === "string" ? req.query.to : "";
    const timezone = typeof req.query.timezone === "string" ? req.query.timezone : "UTC";
    sendSuccess(res, await CareActivityService.getSummary(req.user!.userId, from, to, timezone), "Care activity summary retrieved successfully");
  } catch (err) { next(err); }
};
