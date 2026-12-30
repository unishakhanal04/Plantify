import { NextFunction, Request, Response } from "express";
import { AuthRequest } from "../middlewares/authorized.middleware";
import { getUserById, loginUser, registerUser } from "../services/user.services";
import { sendSuccess } from "../utils/apihelper.util";

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await registerUser(req.body), "Your Plantify account is ready.", 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await loginUser(req.body), "Login successful");
  } catch (err) {
    next(err);
  }
};

export const whoami = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await getUserById(req.user!.userId), "User retrieved successfully");
  } catch (err) {
    next(err);
  }
};
