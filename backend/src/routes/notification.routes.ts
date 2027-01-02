import { Router } from "express";
import { dismiss, listNotifications, markAllRead, markRead, unreadCount } from "../controllers/notification.controllers";
import { authorize } from "../middlewares/authorized.middleware";

const router = Router();
router.use(authorize);
router.get("/unread-count", unreadCount);
router.post("/read-all", markAllRead);
router.get("/", listNotifications);
router.patch("/:id/read", markRead);
router.delete("/:id", dismiss);
export default router;
