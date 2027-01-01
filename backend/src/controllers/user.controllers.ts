import { NextFunction, Request, Response } from "express";
import { AuthRequest } from "../middlewares/authorized.middleware";
import { changePassword, changeProfile, getUserById, loginUser, registerUser } from "../services/user.services";
import { requestPasswordReset, resetPasswordWithToken } from "../services/password-reset.services";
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

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    requestPasswordReset(req.body.email);
    sendSuccess(res, null, "If an account exists for this email, we have sent a link to reset the password.");
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await resetPasswordWithToken(req.body);
    sendSuccess(res, null, "Your password is reset. Please sign in.");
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

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await changeProfile(req.user!.userId, req.body), "Your details are saved.");
  } catch (err) {
    next(err);
  }
};

export const updatePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await changePassword(req.user!.userId, req.body);
    sendSuccess(res, null, "Your password is changed.");
  } catch (err) {
    next(err);
  }
};
