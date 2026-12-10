import type { Attempt, AttemptAnswer } from '../models/attempt.model';
import { QUESTIONS } from './questions.data';

/** Generador pseudoaleatorio determinista (mismo `seed` ⇒ misma secuencia). */
function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Respuestas de ejemplo coherentes con la nota del intento (para que el docente pueda revisarlas). */
export function buildSeedAnswers(key: string, total: number, correct: number): AttemptAnswer[] {
  const rand = seededRandom(key);
  const pool = [...QUESTIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const taken = pool.slice(0, Math.min(total, pool.length));
  const order = taken.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const wrong = new Set(order.slice(0, Math.max(0, taken.length - correct)));

  return taken.map((q, i) => {
    let selected = q.correctIndex;
    if (wrong.has(i)) {
      const others = q.options.map((_, k) => k).filter((k) => k !== q.correctIndex);
      selected = others[Math.floor(rand() * others.length)];
    }
    return {
      questionId: q.id, category: q.category, text: q.text, options: [...q.options],
      correctIndex: q.correctIndex, selected, explanation: q.explanation,
    };
  });
}

/** Los intentos de ejemplo (id `seed-…`) sin detalle reciben respuestas de ejemplo. */
export function withSeedAnswers(attempt: Attempt): Attempt {
  if (!attempt.id.startsWith('seed-') || attempt.answers?.length) return attempt;
  return { ...attempt, answers: buildSeedAnswers(attempt.id, attempt.totalQuestions, attempt.correct) };
}

const RAW_SEED: Attempt[] = [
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

export const SEED_ATTEMPTS: Attempt[] = RAW_SEED.map(withSeedAnswers);
