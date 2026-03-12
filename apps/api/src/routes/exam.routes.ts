import { Router } from "express";
import { ExamController } from "../controllers/exam.controller";
import { QuestionController } from "../controllers/question.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// User Routes
router.post("/token/validate", authenticate, ExamController.validateToken);
router.post("/:id/start", authenticate, ExamController.startExam);
router.get("/session/:id", authenticate, ExamController.getSession);
router.get("/sessions/history", authenticate, ExamController.getHistory);
router.get("/sessions/:id", authenticate, ExamController.getSessionDetail);
router.post("/session/:id/log", authenticate, ExamController.logViolation);
router.post("/session/:id/answer", authenticate, ExamController.answerQuestion);
router.post("/session/:id/flag", authenticate, ExamController.flagQuestion);
router.post("/session/:id/finish", authenticate, ExamController.finishExam);
router.post("/session/:id/timeout", authenticate, ExamController.timeoutExam);

// Admin Exam Routes
router.get("/", authenticate, ExamController.getAllExams);
router.post("/:id/questions/link", authenticate, QuestionController.linkQuestionsToExam);
router.delete("/:id/questions/:questionId/unlink", authenticate, QuestionController.unlinkQuestionFromExam);
router.post("/:id/questions", authenticate, QuestionController.createQuestion);

export default router;
