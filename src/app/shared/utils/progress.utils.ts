import type { Attempt, GradeStatus } from '../../core/models/attempt.model';
import type { GradedAttempt } from '../../core/services/attempt.service';
import { safePercent } from './text.utils';

/* ───────── Dominio por categoría ───────── */
export interface CategoryStat {
  category: string;
  answered: number;
  correct: number;
  percent: number;
}

/** Acierto por categoría a partir del detalle de respuestas (de mayor a menor). */
export function categoryStats(list: readonly Attempt[]): CategoryStat[] {
  const map = new Map<string, { answered: number; correct: number }>();
  for (const attempt of list) {
    for (const ans of attempt.answers ?? []) {
      const s = map.get(ans.category) ?? { answered: 0, correct: 0 };
      s.answered++;
      if (ans.selected === ans.correctIndex) s.correct++;
      map.set(ans.category, s);
    }
  }
  return [...map]
    .map(([category, s]) => ({ category, ...s, percent: safePercent(s.correct, s.answered) }))
    .sort((a, b) => b.percent - a.percent || b.answered - a.answered);
}

/* ───────── Estadística por pregunta ───────── */
export interface QuestionStat {
  times: number;
  wrong: number;
  /** % de acierto. */
  percent: number;
}

export function questionStats(list: readonly Attempt[]): Map<string, QuestionStat> {
  const raw = new Map<string, { times: number; wrong: number }>();
  for (const attempt of list) {
    for (const ans of attempt.answers ?? []) {
      const s = raw.get(ans.questionId) ?? { times: 0, wrong: 0 };
      s.times++;
      if (ans.selected !== ans.correctIndex) s.wrong++;
      raw.set(ans.questionId, s);
    }
  }
  const out = new Map<string, QuestionStat>();
  raw.forEach((s, id) => out.set(id, { ...s, percent: safePercent(s.times - s.wrong, s.times) }));
  return out;
}

/* ───────── Estudiantes que presentaron el test ───────── */
export interface StudentSummary {
  studentId: string;
  studentName: string;
  /** Intentos del más reciente al más antiguo. */
  attempts: GradedAttempt[];
  best: number;
  average: number;
  last: string;
  correct: number;
  total: number;
  percent: number;
  status: GradeStatus;
}

export function summarizeStudents(
  list: readonly GradedAttempt[],
  getStatus: (grade: number) => GradeStatus,
): StudentSummary[] {
  const groups = new Map<string, GradedAttempt[]>();
  for (const a of list) {
    const group = groups.get(a.studentId);
    if (group) group.push(a);
    else groups.set(a.studentId, [a]);
  }

  return [...groups.values()]
    .map((group) => {
      const attempts = [...group].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const grades = attempts.map((a) => a.finalGrade);
      const best = Math.max(...grades);
      const correct = attempts.reduce((s, a) => s + a.correct, 0);
      const total = attempts.reduce((s, a) => s + a.totalQuestions, 0);
      return {
        studentId: attempts[0].studentId,
        studentName: attempts[0].studentName,
        attempts,
        best,
        average: Math.round((grades.reduce((s, g) => s + g, 0) / grades.length) * 10) / 10,
        last: attempts[0].createdAt,
        correct,
        total,
        percent: safePercent(correct, total),
        status: getStatus(best),
      };
    })
    .sort((a, b) => b.last.localeCompare(a.last));
}

/* ───────── Nivel, XP e insignias (estudiante) ───────── */
export interface Badge {
  id: string;
  icon: string;
  title: string;
  hint: string;
  earned: boolean;
}

export interface Progress {
  xp: number;
  level: number;
  title: string;
  levelStart: number;
  levelEnd: number;
  percent: number;
  badges: Badge[];
  earnedCount: number;
}

const LEVEL_TITLES = ['Novato', 'Curioso', 'Explorador', 'Estratega', 'Erudito', 'Sabio', 'Maestro Nexus'];

/** XP necesario para llegar a un nivel: 0, 100, 400, 900… */
export const xpForLevel = (level: number): number => 100 * (Math.max(1, level) - 1) ** 2;

export function computeProgress(list: readonly GradedAttempt[]): Progress {
  const xp = list.reduce(
    (sum, a) => sum + 20 + a.correct * 10 + a.bestStreak * 5 + (a.finalGrade >= 4.5 ? 50 : 0),
    0,
  );
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const levelStart = xpForLevel(level);
  const levelEnd = xpForLevel(level + 1);

  const totalCorrect = list.reduce((s, a) => s + a.correct, 0);
  const bestStreak = Math.max(0, ...list.map((a) => a.bestStreak));
  const categories = categoryStats(list).length;

  const badges: Badge[] = [
    { id: 'first', icon: '🌱', title: 'Primer reto', hint: 'Completa tu primer intento', earned: list.length >= 1 },
    { id: 'streak', icon: '🔥', title: 'En racha', hint: 'Encadena 5 aciertos seguidos', earned: bestStreak >= 5 },
    { id: 'perfect', icon: '💯', title: 'Nota perfecta', hint: 'Responde todo bien en un intento',
      earned: list.some((a) => a.totalQuestions > 0 && a.correct === a.totalQuestions) },
    { id: 'gold', icon: '🏅', title: 'Destacado', hint: 'Consigue 4.5 o más', earned: list.some((a) => a.finalGrade >= 4.5) },
    { id: 'explorer', icon: '🧭', title: 'Explorador', hint: 'Responde en 5 categorías distintas', earned: categories >= 5 },
    { id: 'steady', icon: '📚', title: 'Constante', hint: 'Completa 3 intentos', earned: list.length >= 3 },
    { id: 'sage', icon: '🧠', title: 'Sabio', hint: 'Acumula 30 respuestas correctas', earned: totalCorrect >= 30 },
  ];

  return {
    xp,
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    levelStart,
    levelEnd,
    percent: safePercent(xp - levelStart, levelEnd - levelStart),
    badges,
    earnedCount: badges.filter((b) => b.earned).length,
  };
}
