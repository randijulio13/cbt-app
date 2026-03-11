import "reflect-metadata";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { AppDataSource } from "./data-source";
import { User as UserEntity } from "./entities/User";
import { Exam as ExamEntity } from "./entities/Exam";
import { Question as QuestionEntity } from "./entities/Question";
import { ExamSession as ExamSessionEntity } from "./entities/ExamSession";
import { ExamLog as ExamLogEntity } from "./entities/ExamLog";
import { Option as OptionEntity } from "./entities/Option";
import { ExamResponse as ExamResponseEntity } from "./entities/ExamResponse";
import { User, AuthResponse } from "@cbt/shared";
import { shuffle } from "./utils/shuffle";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "secret";

app.use(cors());
app.use(express.json());

// Auth Middleware
const authenticate = (req: any, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  console.log({ token });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const userRepository = AppDataSource.getRepository(UserEntity);
    const dbUser = await userRepository.findOneBy({ username });

    if (!dbUser) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, dbUser.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user: User = {
      id: dbUser.id,
      username: dbUser.username,
      role: dbUser.role as "admin" | "user",
    };

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "1d" },
    );

    const response: AuthResponse = { user, token };
    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  try {
    const userRepository = AppDataSource.getRepository(UserEntity);
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = userRepository.create({
      username,
      password: hashedPassword,
      role: role || "user",
    });

    await userRepository.save(newUser);
    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Error registering user" });
  }
});

// CBT Routes
app.post("/exams/token/validate", authenticate, async (req: any, res) => {
  const { token } = req.body;
  try {
    const examRepo = AppDataSource.getRepository(ExamEntity);
    console.log({ token });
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
});

app.post("/exams/:id/start", authenticate, async (req: any, res) => {
  const examId = req.params.id;
  const userId = req.user.id;

  try {
    const examRepo = AppDataSource.getRepository(ExamEntity);
    const sessionRepo = AppDataSource.getRepository(ExamSessionEntity);
    const questionRepo = AppDataSource.getRepository(QuestionEntity);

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

    // Shuffle questions
    const shuffledQuestionsArr = shuffle(exam.questions);
    const shuffledQuestions = shuffledQuestionsArr.map((q) => q.id);

    // Shuffle options for each question
    const shuffledOptions: Record<string, string[]> = {};
    shuffledQuestionsArr.forEach((q) => {
      shuffledOptions[q.id] = shuffle(q.options.map((o: any) => o.id));
    });

    const startTime = new Date();
    const endTime = new Date(
      startTime.getTime() + exam.durationMinutes * 60000,
    );

    session = sessionRepo.create({
      user: { id: userId } as any,
      exam,
      startTime,
      endTime,
      shuffledQuestions,
      shuffledOptions,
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
});

app.get("/exams/session/:id", authenticate, async (req: any, res) => {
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

    // Return session but filter out correct answers if we were sending questions here
    // For now, just send session info
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: "Error fetching session" });
  }
});

app.post("/exams/session/:id/log", authenticate, async (req: any, res) => {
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
});

// Answer or Flag question
app.post("/exams/session/:id/answer", authenticate, async (req: any, res) => {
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

    console.log({ id: req.params.id, user: { id: req.user.id } });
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
    res.json({
      message: "Selection saved",
      score,
      isFlagged: response.isFlagged,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error saving answer" });
  }
});

app.post("/exams/session/:id/flag", authenticate, async (req: any, res) => {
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
        score: 0, // Default score if no answer yet
      });
    }

    await responseRepo.save(response);
    res.json({ message: "Flag updated", isFlagged: response.isFlagged });
  } catch (error) {
    res.status(500).json({ message: "Error updating flag" });
  }
});

app.post("/exams/session/:id/finish", authenticate, async (req: any, res) => {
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
});

app.post("/exams/session/:id/timeout", authenticate, async (req: any, res) => {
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
});

app.get("/exams", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  try {
    const examRepo = AppDataSource.getRepository(ExamEntity);
    const exams = await examRepo.find({ relations: ["questions"] });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: "Error fetching exams" });
  }
});

app.get("/questions", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  try {
    const questionRepo = AppDataSource.getRepository(QuestionEntity);
    const questions = await questionRepo.find({ relations: ["options"] });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: "Error fetching questions" });
  }
});

app.post("/exams/:id/questions/link", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  const { questionIds } = req.body;
  try {
    const examRepo = AppDataSource.getRepository(ExamEntity);
    const questionRepo = AppDataSource.getRepository(QuestionEntity);

    const exam = await examRepo.findOne({
      where: { id: req.params.id },
      relations: ["questions"],
    });

    if (!exam) return res.status(404).json({ message: "Exam not found" });

    const questionsToAdd = await questionRepo
      .createQueryBuilder("question")
      .where("question.id IN (:...ids)", { ids: questionIds })
      .getMany();

    exam.questions = [...exam.questions, ...questionsToAdd];
    await examRepo.save(exam);

    res.json({ message: "Questions linked successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error linking questions" });
  }
});

app.delete(
  "/exams/:id/questions/:questionId/unlink",
  authenticate,
  async (req: any, res) => {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });

    try {
      const examRepo = AppDataSource.getRepository(ExamEntity);
      const exam = await examRepo.findOne({
        where: { id: req.params.id },
        relations: ["questions"],
      });

      if (!exam) return res.status(404).json({ message: "Exam not found" });

      exam.questions = exam.questions.filter(
        (q) => q.id !== req.params.questionId,
      );
      await examRepo.save(exam);

      res.json({ message: "Question unlinked successfully" });
    } catch (error) {
      res.status(500).json({ message: "Error unlinking question" });
    }
  },
);

app.post("/exams/:id/questions", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  const { text, options } = req.body;
  try {
    const examRepo = AppDataSource.getRepository(ExamEntity);
    const questionRepo = AppDataSource.getRepository(QuestionEntity);
    const optionRepo = AppDataSource.getRepository(OptionEntity);

    const exam = await examRepo.findOne({
      where: { id: req.params.id },
      relations: ["questions"],
    });

    if (!exam) return res.status(404).json({ message: "Exam not found" });

    const question = questionRepo.create({
      text,
      exams: [exam],
    });
    await questionRepo.save(question);

    for (const oData of options) {
      const option = optionRepo.create({
        ...oData,
        question,
      });
      await optionRepo.save(option);
    }

    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: "Error creating question" });
  }
});

AppDataSource.initialize()
  .then(() => {
    console.log("Data Source has been initialized!");
    app.listen(port, () => {
      console.log(`API Server running at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Error during Data Source initialization", err);
  });
