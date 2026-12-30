import { Router } from "express";
import { login, register, whoami } from "../controllers/user.controllers";
import { authorize } from "../middlewares/authorized.middleware";
import { validateLogin, validateRegister } from "../middlewares/validation.middleware";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.get("/whoami", authorize, whoami);

export default router;
