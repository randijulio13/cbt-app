import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToMany,
  JoinTable,
} from "typeorm";
import { Question } from "./Question";
import { ExamSession } from "./ExamSession";

@Entity()
export class Exam {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column()
  title!: string;

  @Column({ type: "text", nullable: true })
  description!: string;

  @Column()
  durationMinutes!: number;

  @Column({ unique: true })
  token!: string;

  @Column({ type: "int", default: 4 })
  defaultCorrectScore!: number;

  @Column({ type: "int", default: -1 })
  defaultWrongScore!: number;

  @Column({ type: "int", default: 0 })
  defaultUnansweredScore!: number;

  @Column({ default: true })
  isActive!: boolean;

  @ManyToMany(() => Question, (question) => question.exams)
  @JoinTable({
    name: "exam_questions",
  })
  questions!: Question[];

  @OneToMany(() => ExamSession, (session) => session.exam)
  sessions!: ExamSession[];
}
