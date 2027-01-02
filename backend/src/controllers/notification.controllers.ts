import { NextFunction, Response } from "express";
import { AuthRequest } from "../middlewares/authorized.middleware";
import { NotificationService } from "../services/notification.services";
import { sendSuccess } from "../utils/apihelper.util";

const queryText = (value: unknown, fallback: string) => typeof value === "string" && value.trim() ? value.trim().slice(0, 60) : fallback;
const queryPage = (value: unknown) => { const page = Number(value); return Number.isInteger(page) && page > 0 ? page : 1; };

export const listNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => { try { sendSuccess(res, await NotificationService.list(req.user!.userId, queryPage(req.query.page), 20, queryText(req.query.timezone, "UTC"))); } catch (err) { next(err); } };
export const unreadCount = async (req: AuthRequest, res: Response, next: NextFunction) => { try { sendSuccess(res, { count: await NotificationService.unreadCount(req.user!.userId, queryText(req.query.timezone, "UTC")) }); } catch (err) { next(err); } };
export const markRead = async (req: AuthRequest, res: Response, next: NextFunction) => { try { sendSuccess(res, await NotificationService.markRead(req.user!.userId, String(req.params.id))); } catch (err) { next(err); } };
export const markAllRead = async (req: AuthRequest, res: Response, next: NextFunction) => { try { await NotificationService.markAllRead(req.user!.userId); sendSuccess(res, null, "Notifications marked as read."); } catch (err) { next(err); } };
export const dismiss = async (req: AuthRequest, res: Response, next: NextFunction) => { try { sendSuccess(res, await NotificationService.dismiss(req.user!.userId, String(req.params.id))); } catch (err) { next(err); } };
