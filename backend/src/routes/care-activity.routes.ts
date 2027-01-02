import { Router } from "express";
import { authorize } from "../middlewares/authorized.middleware";
import { getCareActivitySummary } from "../controllers/care-activity.controllers";

const router = Router();
router.use(authorize);
router.get("/summary", getCareActivitySummary);
export default router;
