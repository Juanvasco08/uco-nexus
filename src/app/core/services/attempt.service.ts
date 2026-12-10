import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { SEED_ATTEMPTS, withSeedAnswers } from '../data/seed.data';
import type { Attempt, AttemptAnswer, GradeStatus } from '../models/attempt.model';
import { GradingService } from './grading.service';
import { StorageService } from './storage.service';
import { cleanName, toFiniteNumber } from '../../shared/utils/text.utils';

export const ATTEMPTS_KEY = 'uco-nexus.attempts';

export type NewAttempt = Pick<
  Attempt,
  'studentId' | 'studentName' | 'totalQuestions' | 'correct' | 'bestStreak'
> & { answers?: AttemptAnswer[] };

export interface GradedAttempt extends Attempt {
  autoGrade: number;
  finalGrade: number;
  status: GradeStatus;
}

export interface ManualGrade {
  studentName: string;
  correct: number;
  incorrect: number;
  grade: number;
  comment: string;
}

const isList = (v: unknown): v is unknown[] => Array.isArray(v);

function sanitizeAnswers(raw: unknown): AttemptAnswer[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const list = raw.flatMap((item): AttemptAnswer[] => {
    if (typeof item !== 'object' || item === null) return [];
    const a = item as Record<string, unknown>;
    const options = Array.isArray(a['options']) ? a['options'].filter((o): o is string => typeof o === 'string') : [];
    const correctIndex = Number(a['correctIndex']);
    if (typeof a['questionId'] !== 'string' || typeof a['text'] !== 'string' || options.length === 0) return [];
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) return [];
    const sel = a['selected'];
    const selected = typeof sel === 'number' && Number.isInteger(sel) && sel >= 0 && sel < options.length ? sel : null;
    return [{
      questionId: a['questionId'], category: typeof a['category'] === 'string' ? a['category'] : 'Cultura General',
      text: a['text'], options, correctIndex, selected,
      ...(typeof a['explanation'] === 'string' ? { explanation: a['explanation'] } : {}),
    }];
  });
  return list.length > 0 ? list : undefined;
}

/** Convierte un dato guardado en un intento válido o lo descarta (null) si está corrupto. */
function sanitizeAttempt(raw: unknown): Attempt | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;

  const id = typeof r['id'] === 'string' && r['id'] ? r['id'] : null;
  const studentId = typeof r['studentId'] === 'string' && r['studentId'] ? r['studentId'] : null;
  if (!id || !studentId) return null;

  const total = Math.max(0, Math.floor(toFiniteNumber(r['totalQuestions'])));
  const correct = Math.min(Math.max(Math.floor(toFiniteNumber(r['correct'])), 0), total);
  const teacherGrade = Number(r['teacherGrade']);
  const hasGrade = r['teacherGrade'] !== undefined && r['teacherGrade'] !== null
    && Number.isFinite(teacherGrade) && teacherGrade >= 0 && teacherGrade <= 5;
  const date = new Date(String(r['createdAt']));

  return {
    id,
    studentId,
    studentName: cleanName(r['studentName']) || 'Estudiante sin nombre',
    totalQuestions: total,
    correct,
    incorrect: total - correct,
    bestStreak: Math.min(Math.max(Math.floor(toFiniteNumber(r['bestStreak'])), 0), total),
    createdAt: Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString(),
    ...(sanitizeAnswers(r['answers']) ? { answers: sanitizeAnswers(r['answers']) } : {}),
    ...(hasGrade ? { teacherGrade } : {}),
    ...(hasGrade && typeof r['teacherComment'] === 'string' ? { teacherComment: r['teacherComment'] } : {}),
  };
}

export function sanitizeAttempts(raw: unknown): Attempt[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(sanitizeAttempt).filter((a): a is Attempt => a !== null);
}

@Injectable({ providedIn: 'root' })
export class AttemptService {
  private readonly storage = inject(StorageService);
  private readonly grading = inject(GradingService);

  // Si el dato guardado no es una lista (dañado), se usan los datos semilla.
  // Una lista vacía válida se respeta; los registros corruptos se descartan uno a uno.
  private readonly attempts = signal<Attempt[]>(
    sanitizeAttempts(this.storage.read<unknown[]>(ATTEMPTS_KEY, SEED_ATTEMPTS, isList)).map(withSeedAnswers),
  );

  readonly gradedAttempts = computed<GradedAttempt[]>(() =>
    this.attempts().map((attempt) => {
      const autoGrade = this.grading.calculateGrade(attempt.correct, attempt.totalQuestions);
      const finalGrade = attempt.teacherGrade ?? autoGrade;
      return { ...attempt, autoGrade, finalGrade, status: this.grading.getStatus(finalGrade) };
    }),
  );

  readonly totalCorrect = computed(() =>
    this.attempts().reduce((sum, a) => sum + a.correct, 0),
  );

  readonly totalIncorrect = computed(() =>
    this.attempts().reduce((sum, a) => sum + a.incorrect, 0),
  );

  readonly averageGrade = computed(() => {
    const list = this.gradedAttempts();
    if (list.length === 0) return 0;
    const sum = list.reduce((total, a) => total + a.finalGrade, 0);
    return Math.round((sum / list.length) * 10) / 10;
  });

  readonly passedCount = computed(
    () => this.gradedAttempts().filter((a) => a.status !== 'failed').length,
  );

  constructor() {
    effect(() => this.storage.write(ATTEMPTS_KEY, this.attempts()));
  }

  /** Ids de preguntas que este estudiante ya respondió en intentos anteriores. */
  seenQuestionIds(studentId: string | undefined): Set<string> {
    const seen = new Set<string>();
    if (!studentId) return seen;
    for (const a of this.attempts()) {
      if (a.studentId === studentId) a.answers?.forEach((ans) => seen.add(ans.questionId));
    }
    return seen;
  }

  addAttempt(data: NewAttempt): Attempt {
    const total = Math.max(0, Math.floor(toFiniteNumber(data.totalQuestions)));
    const correct = Math.min(Math.max(Math.floor(toFiniteNumber(data.correct)), 0), total);
    const attempt: Attempt = {
      ...data,
      studentName: cleanName(data.studentName) || 'Estudiante sin nombre',
      totalQuestions: total,
      correct,
      bestStreak: Math.max(0, Math.floor(toFiniteNumber(data.bestStreak))),
      id: crypto.randomUUID(),
      incorrect: total - correct,
      createdAt: new Date().toISOString(),
    };
    this.attempts.update((list) => [attempt, ...list]);
    return attempt;
  }

  reviewAttempt(id: string, grade: number, comment = ''): void {
    this.assertValidGrade(grade);
    this.attempts.update((list) =>
      list.map((a) =>
        a.id === id ? { ...a, teacherGrade: grade, teacherComment: comment } : a,
      ),
    );
  }

  registerGrade(data: ManualGrade): void {
    this.assertValidGrade(data.grade);
    if (!cleanName(data.studentName)) throw new RangeError('El nombre del estudiante es obligatorio');

    const name = cleanName(data.studentName);
    const existing = this.attempts().find(
      (a) => a.studentName.toLowerCase() === name.toLowerCase(),
    );

    const created = this.addAttempt({
      studentId: existing?.studentId ?? `manual-${crypto.randomUUID()}`,
      studentName: existing?.studentName ?? name,
      totalQuestions: toFiniteNumber(data.correct) + toFiniteNumber(data.incorrect),
      correct: toFiniteNumber(data.correct),
      bestStreak: 0,
    });

    this.reviewAttempt(created.id, data.grade, (data.comment ?? '').trim());
  }

  /** Cambia el nombre que se muestra en todos los intentos de un estudiante. */
  renameStudent(studentId: string, name: string): void {
    const clean = cleanName(name);
    if (!clean) return;
    this.attempts.update((list) => list.map((a) => (a.studentId === studentId ? { ...a, studentName: clean } : a)));
  }

  private assertValidGrade(grade: number): void {
    if (typeof grade !== 'number' || !Number.isFinite(grade) || grade < 0 || grade > this.grading.maxGrade) {
      throw new RangeError('La nota debe estar entre 0.0 y 5.0');
    }
  }

  reset(): void {
    this.attempts.set([...SEED_ATTEMPTS]);
  }
}