import { NextFunction, Response } from "express";
import { AuthRequest } from "../middlewares/authorized.middleware";
import { OrderService } from "../services/order.services";
import { sendSuccess } from "../utils/apihelper.util";

export const getOrders = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await OrderService.getOrders(req.user!.userId), "Orders retrieved successfully");
  } catch (err) {
    next(err);
  }
};

export const getOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await OrderService.getOrder(req.user!.userId, String(req.params.id)), "Order retrieved successfully");
  } catch (err) {
    next(err);
  }
};

export const placeOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, await OrderService.placeOrder(req.user!.userId, req.body), "Your order is placed.", 201);
  } catch (err) {
    next(err);
  }
};
