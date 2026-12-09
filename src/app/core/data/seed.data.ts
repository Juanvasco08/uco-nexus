import type { Attempt } from '../models/attempt.model';

export const SEED_ATTEMPTS: Attempt[] = [
  {
    id: 'seed-1', studentId: 'stu-1', studentName: 'Laura Gómez',
    totalQuestions: 10, correct: 9, incorrect: 1, bestStreak: 6,
    createdAt: '2026-12-01T14:00:00.000Z',
  },
  {
    id: 'seed-2', studentId: 'stu-2', studentName: 'Carlos Ríos',
    totalQuestions: 10, correct: 6, incorrect: 4, bestStreak: 3,
    createdAt: '2026-12-02T15:30:00.000Z',
  },
  {
    id: 'seed-3', studentId: 'stu-3', studentName: 'Mariana López',
    totalQuestions: 10, correct: 4, incorrect: 6, bestStreak: 2,
    createdAt: '2026-12-03T16:45:00.000Z',
  },
];