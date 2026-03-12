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
  questions?: Question[];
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
  seed: number;
  shuffledQuestions?: string[];
  shuffledOptions?: Record<string, string[]>;
  status: 'in_progress' | 'completed' | 'timed_out';
  responses: ExamResponse[];
  createdAt: string;
}

/**
 * Seeded PRNG using Mulberry32 algorithm.
 */
export function createPRNG(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically shuffles an array based on a seed.
 * The array is sorted by a key (default 'id') first to ensure consistency.
 */
export function seededShuffle<T>(
  array: T[],
  seed: number,
  sortKey: keyof T = 'id' as keyof T
): T[] {
  const prng = createPRNG(seed);
  // Sort first to ensure the base array is always in the same order
  const shuffled = [...array].sort((a, b) => {
    const valA = String(a[sortKey]);
    const valB = String(b[sortKey]);
    return valA.localeCompare(valB);
  });

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export interface ExamLog {
  id: string;
  sessionId: string;
  type: 'tab_switch' | 'exit_fullscreen' | 'refresh';
  timestamp: Date;
  metadata?: string;
}
