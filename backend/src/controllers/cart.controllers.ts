import { NextFunction, Request, Response } from "express";
import { CartService } from "../services/cart.services";
import { sendSuccess } from "../utils/apihelper.util";

export const checkCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await CartService.checkCart(req.body.items), "Cart checked");
  } catch (err) {
    next(err);
  }
};
