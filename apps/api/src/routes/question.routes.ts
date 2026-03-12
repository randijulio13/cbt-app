import { Router } from "express";
import { QuestionController } from "../controllers/question.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// Admin Routes
router.get("/", authenticate, QuestionController.getAllQuestions);

export default router;
