import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, UpdateDateColumn } from "typeorm";
import { ExamSession } from "./ExamSession";
import { Question } from "./Question";
import { Option } from "./Option";

@Entity()
export class ExamResponse {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => ExamSession, (session) => session.responses)
  session!: ExamSession;

  @ManyToOne(() => Question)
  question!: Question;

  @ManyToOne(() => Option, { nullable: true })
  selectedOption?: Option;

  @Column("text", { nullable: true })
  essayAnswer?: string;

  @Column({ type: "int", default: 0 })
  score!: number;

  @Column({ default: false })
  isFlagged!: boolean;

  @UpdateDateColumn()
  updatedAt!: Date;
}
