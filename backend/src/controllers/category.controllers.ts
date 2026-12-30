import { NextFunction, Request, Response } from "express";
import { CategoryService } from "../services/category.services";
import { sendSuccess } from "../utils/apihelper.util";

export const getCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await CategoryService.getCategories(), "Categories retrieved successfully");
  } catch (err) {
    next(err);
  }
};
