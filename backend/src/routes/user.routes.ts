import { Router } from "express";
import { login, register, updatePassword, updateProfile, whoami } from "../controllers/user.controllers";
import { authorize } from "../middlewares/authorized.middleware";
import { validateLogin, validatePasswordChange, validateProfile, validateRegister } from "../middlewares/validation.middleware";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.get("/whoami", authorize, whoami);
router.patch("/profile", authorize, validateProfile, updateProfile);
router.patch("/password", authorize, validatePasswordChange, updatePassword);

export default router;
