import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { SEED_ATTEMPTS } from '../data/seed.data';
import type { Attempt, GradeStatus } from '../models/attempt.model';
import { GradingService } from './grading.service';
import { StorageService } from './storage.service';

export const ATTEMPTS_KEY = 'uco-nexus.attempts';

export type NewAttempt = Pick<
  Attempt,
  'studentId' | 'studentName' | 'totalQuestions' | 'correct' | 'bestStreak'
>;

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

@Injectable({ providedIn: 'root' })
export class AttemptService {
  private readonly storage = inject(StorageService);
  private readonly grading = inject(GradingService);

  private readonly attempts = signal<Attempt[]>(
    this.storage.read(ATTEMPTS_KEY, SEED_ATTEMPTS),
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

  addAttempt(data: NewAttempt): Attempt {
    const attempt: Attempt = {
      ...data,
      id: crypto.randomUUID(),
      incorrect: data.totalQuestions - data.correct,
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

    const name = data.studentName.trim();
    const existing = this.attempts().find(
      (a) => a.studentName.toLowerCase() === name.toLowerCase(),
    );

    const created = this.addAttempt({
      studentId: existing?.studentId ?? `manual-${crypto.randomUUID()}`,
      studentName: existing?.studentName ?? name,
      totalQuestions: data.correct + data.incorrect,
      correct: data.correct,
      bestStreak: 0,
    });

    this.reviewAttempt(created.id, data.grade, data.comment);
  }

  private assertValidGrade(grade: number): void {
    if (!Number.isFinite(grade) || grade < 0 || grade > this.grading.maxGrade) {
      throw new RangeError('La nota debe estar entre 0.0 y 5.0');
    }
  }

  reset(): void {
    this.attempts.set([...SEED_ATTEMPTS]);
  }
}