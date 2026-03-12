import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Question as QuestionEntity } from "../entities/Question";
import { Exam as ExamEntity } from "../entities/Exam";
import { Option as OptionEntity } from "../entities/Option";

export class QuestionController {
  static async getAllQuestions(req: any, res: Response) {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });

    try {
      const questionRepo = AppDataSource.getRepository(QuestionEntity);
      const questions = await questionRepo.find({ relations: ["options"] });
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Error fetching questions" });
    }
  }

  static async linkQuestionsToExam(req: any, res: Response) {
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
  }

  static async unlinkQuestionFromExam(req: any, res: Response) {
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
  }

  static async createQuestion(req: any, res: Response) {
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
  }
}
