import { Request, Response } from "express";
import { In } from "typeorm";
import { AppDataSource } from "../data-source";
import { Exam as ExamEntity } from "../entities/Exam";
import { ExamSession as ExamSessionEntity } from "../entities/ExamSession";
import { Question as QuestionEntity } from "../entities/Question";
import { ExamLog as ExamLogEntity } from "../entities/ExamLog";
import { Option as OptionEntity } from "../entities/Option";
import { ExamResponse as ExamResponseEntity } from "../entities/ExamResponse";

export class ExamController {
  static async validateToken(req: any, res: Response) {
    const { token } = req.body;
    try {
      const examRepo = AppDataSource.getRepository(ExamEntity);
      const exam = await examRepo.findOne({
        where: { token, isActive: true },
        relations: ["questions"],
      });

      if (!exam) {
        return res.status(404).json({ message: "Invalid or inactive token" });
      }

      // Check if user has already taken the exam
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const existingSession = await sessionRepo.findOne({
        where: {
          exam: { id: exam.id },
          user: { id: req.user.id },
        },
      });

      if (
        existingSession &&
        (existingSession.status === "completed" ||
          existingSession.status === "timed_out")
      ) {
        return res
          .status(403)
          .json({ message: "You have already participated in this exam." });
      }

      const questionCounts = exam.questions.reduce(
        (acc: Record<string, number>, q) => {
          acc[q.type] = (acc[q.type] || 0) + 1;
          return acc;
        },
        {},
      );

      res.json({
        examId: exam.id,
        title: exam.title,
        description: exam.description,
        durationMinutes: exam.durationMinutes,
        questionCounts,
      });
    } catch (error) {
      res.status(500).json({ message: "Error validating token" });
    }
  }

  static async startExam(req: any, res: Response) {
    const examId = req.params.id;
    const userId = req.user.id;

    try {
      const examRepo = AppDataSource.getRepository(ExamEntity);
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);

      const exam = await examRepo.findOne({
        where: { id: examId },
        relations: ["questions", "questions.options"],
      });

      if (!exam) return res.status(404).json({ message: "Exam not found" });

      // Check if session already exists
      let session = await sessionRepo.findOne({
        where: {
          user: { id: userId },
          exam: { id: examId },
          status: "in_progress",
        },
      });

      if (session) {
        const fullSession = await sessionRepo.findOne({
          where: { id: session.id },
          relations: [
            "exam",
            "exam.questions",
            "exam.questions.options",
            "responses",
            "responses.question",
            "responses.selectedOption",
          ],
        });
        return res.json(fullSession);
      }

      // Generate a random seed (32-bit integer)
      const seed = Math.floor(Math.random() * 2147483647);

      const startTime = new Date();
      const endTime = new Date(
        startTime.getTime() + exam.durationMinutes * 60000,
      );

      session = sessionRepo.create({
        user: { id: userId } as any,
        exam,
        startTime,
        endTime,
        seed,
        status: "in_progress",
      });

      await sessionRepo.save(session);

      // Fetch again with relations to return full data
      const fullSession = await sessionRepo.findOne({
        where: { id: session.id },
        relations: [
          "exam",
          "exam.questions",
          "exam.questions.options",
          "responses",
          "responses.question",
          "responses.selectedOption",
        ],
      });

      res.status(201).json(fullSession);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error starting exam" });
    }
  }

  static async getSession(req: any, res: Response) {
    try {
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const session = await sessionRepo.findOne({
        where: { exam: { id: req.params.id }, user: { id: req.user.id } },
        relations: [
          "exam",
          "exam.questions",
          "exam.questions.options",
          "responses",
          "responses.question",
          "responses.selectedOption",
        ],
      });

      if (!session) return res.status(404).json({ message: "Session not found" });
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Error fetching session" });
    }
  }

  static async getHistory(req: any, res: Response) {
    try {
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const sessions = await sessionRepo.find({
        where: {
          user: { id: req.user.id },
          status: In(["completed", "timed_out"]),
        },
        relations: ["exam", "responses"],
        order: { createdAt: "DESC" },
      });

      res.json(sessions);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error fetching history" });
    }
  }

  static async getSessionDetail(req: any, res: Response) {
    try {
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const session = await sessionRepo.findOne({
        where: { id: req.params.id, user: { id: req.user.id } },
        relations: [
          "exam",
          "exam.questions",
          "exam.questions.options",
          "responses",
          "responses.question",
          "responses.selectedOption",
        ],
      });

      if (!session) return res.status(404).json({ message: "Session not found" });

      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Error fetching session details" });
    }
  }

  static async logViolation(req: any, res: Response) {
    const { type, metadata } = req.body;
    try {
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const logRepo = AppDataSource.getRepository(ExamLogEntity);

      const session = await sessionRepo.findOneBy({
        exam: { id: req.params.id },
        user: { id: req.user.id },
      });
      if (!session) return res.status(404).json({ message: "Session not found" });

      const log = logRepo.create({
        session,
        type,
        metadata,
      });

      await logRepo.save(log);
      res.status(201).json({ message: "Violation logged" });
    } catch (error) {
      res.status(500).json({ message: "Error logging violation" });
    }
  }

  static async answerQuestion(req: any, res: Response) {
    const { questionId, optionId, essayAnswer, isFlagged } = req.body;
    try {
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const responseRepo = AppDataSource.getRepository(ExamResponseEntity);
      const questionRepo = AppDataSource.getRepository(QuestionEntity);
      const optionRepo = AppDataSource.getRepository(OptionEntity);

      const session = await sessionRepo.findOne({
        where: { exam: { id: req.params.id }, user: { id: req.user.id } },
        relations: ["exam"],
      });

      if (!session || session.status !== "in_progress") {
        return res.status(403).json({ message: "Invalid or inactive session" });
      }

      const question = await questionRepo.findOne({
        where: { id: questionId },
        relations: ["options"],
      });
      if (!question)
        return res.status(404).json({ message: "Question not found" });

      let score = 0;
      let selectedOption = null;

      if (question.type === "essay") {
        score = 0;
      } else {
        selectedOption = optionId
          ? await optionRepo.findOne({ where: { id: optionId } })
          : null;

        if (selectedOption) {
          if (question.type === "weighted") {
            score = selectedOption.score;
          } else {
            if (selectedOption.isCorrect) {
              score = question.correctScore ?? session.exam.defaultCorrectScore;
            } else {
              score = question.wrongScore ?? session.exam.defaultWrongScore;
            }
          }
        } else {
          score = question.unansweredScore ?? session.exam.defaultUnansweredScore;
        }
      }

      // Upsert response
      let response = await responseRepo.findOne({
        where: { session: { id: session.id }, question: { id: question.id } },
      });

      if (response) {
        if (optionId !== undefined)
          response.selectedOption = selectedOption || undefined;
        if (essayAnswer !== undefined) response.essayAnswer = essayAnswer;
        if (isFlagged !== undefined) response.isFlagged = isFlagged;
        response.score = score;
      } else {
        response = responseRepo.create({
          session,
          question,
          selectedOption: selectedOption || undefined,
          essayAnswer,
          isFlagged: isFlagged || false,
          score,
        });
      }

      await responseRepo.save(response);
      res.json({ message: "Selection saved" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error saving answer" });
    }
  }

  static async flagQuestion(req: any, res: Response) {
    const { questionId, isFlagged } = req.body;
    try {
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const responseRepo = AppDataSource.getRepository(ExamResponseEntity);
      const questionRepo = AppDataSource.getRepository(QuestionEntity);

      const session = await sessionRepo.findOneBy({
        exam: { id: req.params.id },
        user: { id: req.user.id },
      });
      if (!session) return res.status(404).json({ message: "Session not found" });

      let response = await responseRepo.findOne({
        where: { session: { id: session.id }, question: { id: questionId } },
      });

      if (response) {
        response.isFlagged = isFlagged;
      } else {
        const question = await questionRepo.findOneBy({ id: questionId });
        if (!question)
          return res.status(404).json({ message: "Question not found" });

        response = responseRepo.create({
          session,
          question,
          isFlagged,
          score: 0,
        });
      }

      await responseRepo.save(response);
      res.json({ message: "Flag updated", isFlagged: response.isFlagged });
    } catch (error) {
      res.status(500).json({ message: "Error updating flag" });
    }
  }

  static async finishExam(req: any, res: Response) {
    try {
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const session = await sessionRepo.findOneBy({
        exam: { id: req.params.id },
        user: { id: req.user.id },
        status: "in_progress",
      });

      if (!session)
        return res.status(404).json({ message: "Active session not found" });

      session.status = "completed";
      await sessionRepo.save(session);
      res.json({ message: "Exam finished", status: session.status });
    } catch (error) {
      res.status(500).json({ message: "Error finishing exam" });
    }
  }

  static async timeoutExam(req: any, res: Response) {
    try {
      const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
      const session = await sessionRepo.findOneBy({
        exam: { id: req.params.id },
        user: { id: req.user.id },
        status: "in_progress",
      });

      if (!session)
        return res.status(404).json({ message: "Active session not found" });

      session.status = "timed_out";
      await sessionRepo.save(session);
      res.json({ message: "Exam timed out", status: session.status });
    } catch (error) {
      res.status(500).json({ message: "Error handling timeout" });
    }
  }

  static async getAllExams(req: any, res: Response) {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });

    try {
      const examRepo = AppDataSource.getRepository(ExamEntity);
      const exams = await examRepo.find({ relations: ["questions"] });
      res.json(exams);
    } catch (error) {
      res.status(500).json({ message: "Error fetching exams" });
    }
  }
}
