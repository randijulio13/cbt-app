import { Router } from "express";
import authRoutes from "./auth.routes";
import examRoutes from "./exam.routes";
import questionRoutes from "./question.routes";

const router = Router();

router.use("/", authRoutes);
router.use("/exams", examRoutes);
router.use("/questions", questionRoutes);

export default router;
