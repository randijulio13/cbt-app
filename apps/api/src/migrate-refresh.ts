import "reflect-metadata";
import { DataSource } from "typeorm";
import { AppDataSource } from "./data-source";
import { User } from "./entities/User";
import { Exam } from "./entities/Exam";
import { Question } from "./entities/Question";
import { Option } from "./entities/Option";
import { ExamSession } from "./entities/ExamSession";
import { ExamLog } from "./entities/ExamLog";
import { ExamResponse } from "./entities/ExamResponse";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Creates a temporary DataSource with dropSchema:true to wipe all tables,
 * then reinitializes the main AppDataSource to recreate them via synchronize.
 * This is more reliable than manually listing table names.
 */
async function dropAndRecreateSchema(): Promise<void> {
  const dropDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "cbt_db",
    entities: [
      User,
      Exam,
      Question,
      Option,
      ExamSession,
      ExamLog,
      ExamResponse,
    ],
    // dropSchema drops all tables in the schema before synchronize runs
    dropSchema: true,
    synchronize: true,
    logging: false,
  });

  await dropDataSource.initialize();
  await dropDataSource.destroy();
  console.log("✅ All tables dropped & recreated successfully.");
}

async function runSeed(): Promise<void> {
  const userRepo = AppDataSource.getRepository(User);
  const examRepo = AppDataSource.getRepository(Exam);
  const questionRepo = AppDataSource.getRepository(Question);
  const optionRepo = AppDataSource.getRepository(Option);

  // 1. Create Admin User
  const hashedPassword = await bcrypt.hash("admin", 10);
  const user = userRepo.create({
    username: "admin",
    password: hashedPassword,
    role: "admin",
  });
  await userRepo.save(user);
  console.log("✅ Admin user created: admin/admin");

  // 2. Create Exam
  const examToken = "CBT77";
  const exam = examRepo.create({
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
  console.log(`✅ Exam created with token: ${examToken}`);

  // 3. Create Questions & Options
  const questionsData = [
    {
      text: "What does CSS stand for?",
      type: "multiple_choice" as const,
      category: "Programming",
      correctScore: 10,
      options: [
        { text: "Cascading Style Sheets", isCorrect: true, score: 1 },
        { text: "Creative Style System", isCorrect: false, score: 0 },
        { text: "Computer Style Sheets", isCorrect: false, score: 0 },
        { text: "Colorful Style Syntax", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which company developed JavaScript?",
      type: "multiple_choice" as const,
      category: "Programming",
      correctScore: 10,
      options: [
        { text: "Netscape", isCorrect: true, score: 1 },
        { text: "Microsoft", isCorrect: false, score: 0 },
        { text: "Sun Microsystems", isCorrect: false, score: 0 },
        { text: "IBM", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "What does SQL stand for?",
      type: "multiple_choice" as const,
      category: "Database",
      correctScore: 10,
      options: [
        { text: "Structured Query Language", isCorrect: true, score: 1 },
        { text: "Simple Query Language", isCorrect: false, score: 0 },
        { text: "Sequential Query Language", isCorrect: false, score: 0 },
        { text: "Standard Question Language", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which HTTP status code means 'Not Found'?",
      type: "multiple_choice" as const,
      category: "Web",
      correctScore: 10,
      options: [
        { text: "404", isCorrect: true, score: 1 },
        { text: "500", isCorrect: false, score: 0 },
        { text: "200", isCorrect: false, score: 0 },
        { text: "403", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which data structure uses FIFO?",
      type: "multiple_choice" as const,
      category: "Computer Science",
      correctScore: 10,
      options: [
        { text: "Queue", isCorrect: true, score: 1 },
        { text: "Stack", isCorrect: false, score: 0 },
        { text: "Tree", isCorrect: false, score: 0 },
        { text: "Graph", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which data structure uses LIFO?",
      type: "multiple_choice" as const,
      category: "Computer Science",
      correctScore: 10,
      options: [
        { text: "Stack", isCorrect: true, score: 1 },
        { text: "Queue", isCorrect: false, score: 0 },
        { text: "Array", isCorrect: false, score: 0 },
        { text: "Tree", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "What is the main purpose of Git?",
      type: "multiple_choice" as const,
      category: "Programming",
      correctScore: 10,
      options: [
        { text: "Version control", isCorrect: true, score: 1 },
        { text: "Database management", isCorrect: false, score: 0 },
        { text: "Web hosting", isCorrect: false, score: 0 },
        { text: "Operating system", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which language is primarily used for Android development?",
      type: "multiple_choice" as const,
      category: "Programming",
      correctScore: 10,
      options: [
        { text: "Kotlin", isCorrect: true, score: 1 },
        { text: "Swift", isCorrect: false, score: 0 },
        { text: "Python", isCorrect: false, score: 0 },
        { text: "Ruby", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "What is the default port for HTTP?",
      type: "multiple_choice" as const,
      category: "Networking",
      correctScore: 10,
      options: [
        { text: "80", isCorrect: true, score: 1 },
        { text: "443", isCorrect: false, score: 0 },
        { text: "22", isCorrect: false, score: 0 },
        { text: "21", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "What is the default port for HTTPS?",
      type: "multiple_choice" as const,
      category: "Networking",
      correctScore: 10,
      options: [
        { text: "443", isCorrect: true, score: 1 },
        { text: "80", isCorrect: false, score: 0 },
        { text: "22", isCorrect: false, score: 0 },
        { text: "25", isCorrect: false, score: 0 },
      ],
    },

    {
      text: "Explain the difference between synchronous and asynchronous programming.",
      type: "essay" as const,
      category: "Programming",
      options: [],
    },
    {
      text: "What is the purpose of a database index?",
      type: "essay" as const,
      category: "Database",
      options: [],
    },
    {
      text: "Explain the concept of REST API.",
      type: "essay" as const,
      category: "Web",
      options: [],
    },
    {
      text: "What is the difference between TCP and UDP?",
      type: "essay" as const,
      category: "Networking",
      options: [],
    },
    {
      text: "Explain how garbage collection works in modern programming languages.",
      type: "essay" as const,
      category: "Programming",
      options: [],
    },
    {
      text: "What are the advantages of microservice architecture?",
      type: "essay" as const,
      category: "Software Architecture",
      options: [],
    },
    {
      text: "Explain the concept of normalization in databases.",
      type: "essay" as const,
      category: "Database",
      options: [],
    },
    {
      text: "What is Big-O notation?",
      type: "essay" as const,
      category: "Computer Science",
      options: [],
    },
    {
      text: "Explain the difference between authentication and authorization.",
      type: "essay" as const,
      category: "Security",
      options: [],
    },
    {
      text: "What is containerization and why is Docker used?",
      type: "essay" as const,
      category: "DevOps",
      options: [],
    },

    {
      text: "When facing a difficult bug, what do you usually do first?",
      type: "weighted" as const,
      category: "Psychology",
      options: [
        {
          text: "Analyze logs and debug systematically",
          isCorrect: false,
          score: 5,
        },
        {
          text: "Search online for similar issues",
          isCorrect: false,
          score: 4,
        },
        { text: "Ask a colleague for help", isCorrect: false, score: 3 },
        { text: "Take a break and return later", isCorrect: false, score: 2 },
      ],
    },
    {
      text: "How do you approach learning a new programming language?",
      type: "weighted" as const,
      category: "Psychology",
      options: [
        { text: "Build a small project", isCorrect: false, score: 5 },
        { text: "Read documentation first", isCorrect: false, score: 4 },
        { text: "Watch tutorials", isCorrect: false, score: 3 },
        { text: "Experiment randomly", isCorrect: false, score: 2 },
      ],
    },
    {
      text: "How do you handle tight deadlines?",
      type: "weighted" as const,
      category: "Psychology",
      options: [
        { text: "Prioritize tasks carefully", isCorrect: false, score: 5 },
        { text: "Work longer hours", isCorrect: false, score: 3 },
        { text: "Delegate tasks", isCorrect: false, score: 4 },
        { text: "Feel stressed and rush", isCorrect: false, score: 1 },
      ],
    },
    {
      text: "When working in a team, your role is usually:",
      type: "weighted" as const,
      category: "Psychology",
      options: [
        { text: "Coordinator", isCorrect: false, score: 5 },
        { text: "Problem solver", isCorrect: false, score: 4 },
        { text: "Supporter", isCorrect: false, score: 3 },
        { text: "Observer", isCorrect: false, score: 2 },
      ],
    },
    {
      text: "How do you react to critical feedback?",
      type: "weighted" as const,
      category: "Psychology",
      options: [
        { text: "Reflect and improve", isCorrect: false, score: 5 },
        { text: "Ask for clarification", isCorrect: false, score: 4 },
        { text: "Feel discouraged", isCorrect: false, score: 2 },
        { text: "Ignore it", isCorrect: false, score: 1 },
      ],
    },

    // 25 additional multiple choice to reach 50

    {
      text: "Which protocol is used to send email?",
      type: "multiple_choice" as const,
      category: "Networking",
      correctScore: 10,
      options: [
        { text: "SMTP", isCorrect: true, score: 1 },
        { text: "FTP", isCorrect: false, score: 0 },
        { text: "HTTP", isCorrect: false, score: 0 },
        { text: "SNMP", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which protocol is used to retrieve email?",
      type: "multiple_choice" as const,
      category: "Networking",
      correctScore: 10,
      options: [
        { text: "IMAP", isCorrect: true, score: 1 },
        { text: "SMTP", isCorrect: false, score: 0 },
        { text: "HTTP", isCorrect: false, score: 0 },
        { text: "SSH", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which JavaScript method converts JSON string to object?",
      type: "multiple_choice" as const,
      category: "Programming",
      correctScore: 10,
      options: [
        { text: "JSON.parse()", isCorrect: true, score: 1 },
        { text: "JSON.stringify()", isCorrect: false, score: 0 },
        { text: "JSON.object()", isCorrect: false, score: 0 },
        { text: "JSON.convert()", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which HTML tag is used for the largest heading?",
      type: "multiple_choice" as const,
      category: "Web",
      correctScore: 10,
      options: [
        { text: "<h1>", isCorrect: true, score: 1 },
        { text: "<h6>", isCorrect: false, score: 0 },
        { text: "<header>", isCorrect: false, score: 0 },
        { text: "<heading>", isCorrect: false, score: 0 },
      ],
    },
    {
      text: "Which algorithm is used for shortest path in graphs?",
      type: "multiple_choice" as const,
      category: "Computer Science",
      correctScore: 10,
      options: [
        { text: "Dijkstra", isCorrect: true, score: 1 },
        { text: "Bubble Sort", isCorrect: false, score: 0 },
        { text: "Merge Sort", isCorrect: false, score: 0 },
        { text: "Quick Sort", isCorrect: false, score: 0 },
      ],
    },

    {
      text: "Which sorting algorithm has average complexity O(n log n)?",
      type: "multiple_choice" as const,
      category: "Computer Science",
      correctScore: 10,
      options: [
        { text: "Merge Sort", isCorrect: true, score: 1 },
        { text: "Bubble Sort", isCorrect: false, score: 0 },
        { text: "Insertion Sort", isCorrect: false, score: 0 },
        { text: "Selection Sort", isCorrect: false, score: 0 },
      ],
    },

    {
      text: "Which language is used for iOS development?",
      type: "multiple_choice" as const,
      category: "Programming",
      correctScore: 10,
      options: [
        { text: "Swift", isCorrect: true, score: 1 },
        { text: "Java", isCorrect: false, score: 0 },
        { text: "Kotlin", isCorrect: false, score: 0 },
        { text: "C#", isCorrect: false, score: 0 },
      ],
    },

    {
      text: "Which command is used to initialize a git repository?",
      type: "multiple_choice" as const,
      category: "DevOps",
      correctScore: 10,
      options: [
        { text: "git init", isCorrect: true, score: 1 },
        { text: "git start", isCorrect: false, score: 0 },
        { text: "git create", isCorrect: false, score: 0 },
        { text: "git repo", isCorrect: false, score: 0 },
      ],
    },

    {
      text: "Which database is NoSQL?",
      type: "multiple_choice" as const,
      category: "Database",
      correctScore: 10,
      options: [
        { text: "MongoDB", isCorrect: true, score: 1 },
        { text: "PostgreSQL", isCorrect: false, score: 0 },
        { text: "MySQL", isCorrect: false, score: 0 },
        { text: "SQLite", isCorrect: false, score: 0 },
      ],
    },

    {
      text: "Which Linux command lists files?",
      type: "multiple_choice" as const,
      category: "Linux",
      correctScore: 10,
      options: [
        { text: "ls", isCorrect: true, score: 1 },
        { text: "cd", isCorrect: false, score: 0 },
        { text: "mv", isCorrect: false, score: 0 },
        { text: "rm", isCorrect: false, score: 0 },
      ],
    },
  ];

  for (const qData of questionsData) {
    const question = questionRepo.create({
      text: qData.text,
      type: qData.type,
      category: qData.category,
      exams: [exam],
    });
    await questionRepo.save(question);

    for (const oData of qData.options) {
      const option = optionRepo.create({ ...oData, question });
      await optionRepo.save(option);
    }
  }

  console.log("✅ Questions & options seeded.");
}

// ─── Main ──────────────────────────────────────────────────────────────────────

async function migrateRefresh(): Promise<void> {
  try {
    console.log("🗑️  Dropping all tables & recreating schema...");
    await dropAndRecreateSchema();

    console.log("🔄 Initializing main data source...");
    await AppDataSource.initialize();

    console.log("🌱 Running seeders...");
    await runSeed();

    console.log("\n🎉 migrate:refresh --seed completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during migrate:refresh:", error);
    process.exit(1);
  }
}

migrateRefresh();
