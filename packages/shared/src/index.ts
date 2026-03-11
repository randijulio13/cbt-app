export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ExamSession {
  id: string;
  userId: string;
  examId: string;
  startTime: Date;
  endTime: Date;
  token: string;
}
