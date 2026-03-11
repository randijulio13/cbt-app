export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  token: string;
  isActive: boolean;
  defaultCorrectScore: number;
  defaultWrongScore: number;
  defaultUnansweredScore: number;
}

export interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
  score: number;
}

export interface Question {
  id: string;
  text: string;
  type: 'multiple_choice' | 'essay' | 'weighted';
  category?: string;
  correctScore?: number;
  wrongScore?: number;
  unansweredScore?: number;
  options: Option[];
}

export interface ExamResponse {
  id: string;
  session: ExamSession;
  question: Question;
  selectedOption?: Option;
  essayAnswer?: string;
  isFlagged: boolean;
  score: number;
}

export interface ExamSession {
  id: string;
  user: User;
  exam: Exam;
  startTime: Date;
  endTime: Date;
  shuffledQuestions: string[];
  shuffledOptions: Record<string, string[]>;
  status: 'in_progress' | 'completed' | 'timed_out';
  responses: ExamResponse[];
}

export interface ExamLog {
  id: string;
  sessionId: string;
  type: 'tab_switch' | 'exit_fullscreen' | 'refresh';
  timestamp: Date;
  metadata?: string;
}
