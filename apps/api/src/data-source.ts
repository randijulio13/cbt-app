import { DataSource } from "typeorm";
import { User } from "./entities/User";
import { Exam } from "./entities/Exam";
import { Question } from "./entities/Question";
import { Option } from "./entities/Option";
import { ExamSession } from "./entities/ExamSession";
import { ExamLog } from "./entities/ExamLog";
import { ExamResponse } from "./entities/ExamResponse";
import dotenv from "dotenv";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "postgres", // You can change this to "mysql" or "sqlite" as needed
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "cbt_db",
  synchronize: true, // Use false in production
  logging: false,
  entities: [User, Exam, Question, Option, ExamSession, ExamLog, ExamResponse],
  subscribers: [],
  migrations: [],
});
