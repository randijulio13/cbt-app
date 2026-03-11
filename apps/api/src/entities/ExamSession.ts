import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from "typeorm";
import { User } from "./User";
import { Exam } from "./Exam";
import { ExamLog } from "./ExamLog";
import { ExamResponse } from "./ExamResponse";

@Entity()
export class ExamSession {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => User)
  user!: User;

  @ManyToOne(() => Exam)
  exam!: Exam;

  @Column({ type: "timestamp" })
  startTime!: Date;

  @Column({ type: "timestamp" })
  endTime!: Date;

  @Column("simple-array")
  shuffledQuestions!: string[];

  @Column("simple-json")
  shuffledOptions!: { [questionId: string]: string[] };

  @Column({ type: "varchar", default: "in_progress" })
  status!: "in_progress" | "completed" | "timed_out";

  @OneToMany(() => ExamLog, (log) => log.session)
  logs!: ExamLog[];

  @OneToMany(() => ExamResponse, (response) => response.session)
  responses!: ExamResponse[];

  @CreateDateColumn()
  createdAt!: Date;
}
