import { NextFunction, Response } from "express";
import { AuthRequest } from "../middlewares/authorized.middleware";
import { PlantService } from "../services/plant.services";
import { sendSuccess } from "../utils/apihelper.util";

export const getPlants = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await PlantService.getPlants(req.user!.userId), "Plants retrieved successfully");
  } catch (err) {
    next(err);
  }
};

export const getPlant = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await PlantService.getPlant(req.user!.userId, String(req.params.id)), "Plant retrieved successfully");
  } catch (err) {
    next(err);
  }
};

export const addPlant = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await PlantService.addPlant(req.user!.userId, req.body), "Plant added.", 201);
  } catch (err) {
    next(err);
  }
};

export const updatePlant = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await PlantService.updatePlant(req.user!.userId, String(req.params.id), req.body), "Plant updated.");
  } catch (err) {
    next(err);
  }
};

export const markCareDone = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const plant = await PlantService.markCareDone(req.user!.userId, String(req.params.id), req.body.kind);
    sendSuccess(res, plant, "Care saved.");
  } catch (err) {
    next(err);
  }
};

export const getCareHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await PlantService.getCareHistory(req.user!.userId, String(req.params.id)), "Care history retrieved successfully");
  } catch (err) {
    next(err);
  }
};

export const removePlant = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await PlantService.removePlant(req.user!.userId, String(req.params.id));
    sendSuccess(res, null, "Plant removed.");
  } catch (err) {
    next(err);
  }
};
