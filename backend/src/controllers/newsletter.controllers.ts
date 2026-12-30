import { NextFunction, Request, Response } from "express";
import { NewsletterService } from "../services/newsletter.services";
import { sendSuccess } from "../utils/apihelper.util";

export const subscribe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subscriber = await NewsletterService.subscribe(req.body.email);
    sendSuccess(res, subscriber, "Thank you, you are on the list.", 201);
  } catch (err) {
    next(err);
  }
};
