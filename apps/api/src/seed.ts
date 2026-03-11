import "reflect-metadata";
import { AppDataSource } from "./data-source";
import { User } from "./entities/User";
import { Exam } from "./entities/Exam";
import { Question } from "./entities/Question";
import { Option } from "./entities/Option";
import bcrypt from "bcryptjs";

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log("Data Source initialized for seeding...");

    const userRepo = AppDataSource.getRepository(User);
    const examRepo = AppDataSource.getRepository(Exam);
    const questionRepo = AppDataSource.getRepository(Question);
    const optionRepo = AppDataSource.getRepository(Option);

    // 1. Create User
    const existingUser = await userRepo.findOneBy({ username: "admin" });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash("admin", 10);
      const user = userRepo.create({
        username: "admin",
        password: hashedPassword,
        role: "admin",
      });
      await userRepo.save(user);
      console.log("Admin user created: admin/admin");
    }

    // 2. Create Exam
    const examToken = "CBT77";
    let exam = await examRepo.findOneBy({ token: examToken });
    if (!exam) {
      exam = examRepo.create({
        title: "Web Development Fundamentals",
        description: "A basic exam covering HTML, CSS, and JS basics.",
        durationMinutes: 30,
        token: examToken,
        isActive: true,
        defaultCorrectScore: 4,
        defaultWrongScore: -1,
        defaultUnansweredScore: 0,
      });
      await examRepo.save(exam);
      console.log(`Exam created with token: ${examToken}`);
    }

    // 3. Create Questions & Options
    const questionsData = [
      {
        text: "What does HTML stand for?",
        type: "multiple_choice" as const,
        category: "Programming",
        correctScore: 10, // Override!
        options: [
          { text: "Hyper Text Markup Language", isCorrect: true, score: 1 },
          { text: "Hyper Text Main Language", isCorrect: false, score: 0 },
          { text: "High Tech Modern Language", isCorrect: false, score: 0 },
          { text: "Hyper Tool Markup Language", isCorrect: false, score: 0 },
        ],
      },
      {
        text: "Explain how a closure works in JavaScript.",
        type: "essay" as const,
        category: "Programming",
        options: [],
      },
      {
        text: "In a stressful situation, how do you typically react?",
        type: "weighted" as const,
        category: "Psychology",
        options: [
          { text: "Stay calm and analyze", isCorrect: false, score: 5 },
          { text: "Seek help immediately", isCorrect: false, score: 3 },
          { text: "Feel overwhelmed but continue", isCorrect: false, score: 2 },
          { text: "Panic", isCorrect: false, score: 1 },
        ],
      },
    ];

    for (const qData of questionsData) {
      const existingQ = await questionRepo.findOne({
         where: { text: qData.text },
         relations: ["exams"]
      });
      
      if (!existingQ) {
        const question = questionRepo.create({
          text: qData.text,
          type: qData.type,
          category: qData.category,
          exams: [exam],
        });
        await questionRepo.save(question);

        for (const oData of qData.options) {
          const option = optionRepo.create({
             ...oData,
             question: question
          });
          await optionRepo.save(option);
        }
      }
    }

    console.log("Seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error during seeding:", error);
    process.exit(1);
  }
}

seed();
