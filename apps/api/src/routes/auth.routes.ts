import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.post("/login", AuthController.login);
router.post("/register", AuthController.register);
router.post("/logout", authenticate, AuthController.logout);
router.get("/auth/validate", authenticate, AuthController.validate);

export default router;
