import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from "typeorm";
import { ExamSession } from "./ExamSession";

@Entity()
export class ExamLog {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => ExamSession, (session) => session.logs)
  session!: ExamSession;

  @Column({
    type: "enum",
    enum: ["tab_switch", "exit_fullscreen", "refresh"],
  })
  type!: string;

  @CreateDateColumn()
  timestamp!: Date;

  @Column({ type: "text", nullable: true })
  metadata!: string;
}
