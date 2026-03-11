import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, OneToMany } from "typeorm";
import { Exam } from "./Exam";
import { Option } from "./Option";

@Entity()
export class Question {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column("text")
  text!: string;

  @Column({ type: "varchar", default: "multiple_choice" })
  type!: 'multiple_choice' | 'essay' | 'weighted';

  @Column({ type: "varchar", nullable: true })
  category?: string;

  @Column({ type: "int", nullable: true })
  correctScore?: number;

  @Column({ type: "int", nullable: true })
  wrongScore?: number;

  @Column({ type: "int", nullable: true })
  unansweredScore?: number;

  @ManyToMany(() => Exam, (exam) => exam.questions)
  exams!: Exam[];

  @OneToMany(() => Option, (option) => option.question)
  options!: Option[];
}
