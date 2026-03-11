import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Question } from "./Question";

@Entity()
export class Option {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column("text")
  text!: string;

  @Column({ default: false })
  isCorrect!: boolean;

  @Column({ type: "int", default: 0 })
  score!: number;

  @ManyToOne(() => Question, (question) => question.options)
  question!: Question;
}
