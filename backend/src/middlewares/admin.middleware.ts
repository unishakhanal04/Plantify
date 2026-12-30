import { NextFunction, Response } from "express";
import { HttpException } from "../exceptions/http-exception";
import { UserRepository } from "../repositories/user.repository";
import { AuthRequest } from "./authorized.middleware";

/** Use after `authorize`. Reads the role from the database, so removing an admin takes effect at once. */
export const adminOnly = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const user = await UserRepository.findById(req.user!.userId);
    if (user?.role !== "admin") throw new HttpException(403, "Only admins can do this.");
    next();
  } catch (err) {
    next(err);
  }
};
