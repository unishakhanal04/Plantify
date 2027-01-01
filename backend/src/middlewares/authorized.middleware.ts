import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { CONSTANTS } from "../config/constant";
import { JwtPayload } from "../types/user.type";
import { HttpException } from "../exceptions/http-exception";
import { UserRepository } from "../repositories/user.repository";

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

/** Checks the token, and that the password has not been reset since it was made. */
export const authorize = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new HttpException(401, "No token provided"));
  }

  const token = authHeader.split(" ")[1];
  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(token, CONSTANTS.JWT_SECRET) as JwtPayload;
  } catch {
    return next(new HttpException(401, "Invalid or expired token"));
  }

  try {
    const user = await UserRepository.findById(decoded.userId);
    if (!user) throw new HttpException(401, "This account no longer exists.");
    if (user.tokenVersion !== (decoded.version ?? 0)) {
      throw new HttpException(401, "Your password was reset. Please sign in again.");
    }
    req.user = decoded;
    next();
  } catch (err) {
    next(err);
  }
};
