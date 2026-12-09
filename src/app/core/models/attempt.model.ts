export type GradeStatus = 'outstanding' | 'passed' | 'failed';

export interface Attempt {
  id: string;
  studentId: string;
  studentName: string;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  bestStreak: number;
  createdAt: string;
  teacherGrade?: number;
  teacherComment?: string;
}