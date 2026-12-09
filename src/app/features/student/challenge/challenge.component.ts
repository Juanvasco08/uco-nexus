import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QUESTIONS } from '../../../core/data/questions.data';
import { AttemptService } from '../../../core/services/attempt.service';
import { AuthService } from '../../../core/services/auth.service';
import { GradingService } from '../../../core/services/grading.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';

export const QUESTION_SECONDS = 20;
type Phase = 'ready' | 'playing' | 'feedback' | 'finished';

@Component({
  selector: 'app-challenge',
  imports: [RouterLink, StatCardComponent],
  templateUrl: './challenge.component.html',
})
export class ChallengeComponent {
  private readonly attempts = inject(AttemptService);
  private readonly auth = inject(AuthService);
  private readonly grading = inject(GradingService);
  private timerId?: ReturnType<typeof setInterval>;

  readonly total = QUESTIONS.length;
  readonly seconds = QUESTION_SECONDS;

  readonly phase = signal<Phase>('ready');
  readonly index = signal(0);
  readonly secondsLeft = signal(QUESTION_SECONDS);
  readonly selected = signal<number | null>(null);
  readonly correct = signal(0);
  readonly incorrect = signal(0);
  readonly streak = signal(0);
  readonly bestStreak = signal(0);
  readonly score = signal(0);

  readonly question = computed(() => QUESTIONS[this.index()]);
  readonly isLast = computed(() => this.index() === this.total - 1);
  readonly grade = computed(() => this.grading.calculateGrade(this.correct(), this.total));
  readonly status = computed(() => this.grading.getStatus(this.grade()));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopTimer());
  }

  start(): void {
    this.index.set(0);
    this.correct.set(0);
    this.incorrect.set(0);
    this.streak.set(0);
    this.bestStreak.set(0);
    this.score.set(0);
    this.showQuestion();
  }

  answer(option: number | null): void {
    if (this.phase() !== 'playing') return;

    this.stopTimer();
    this.selected.set(option);

    if (option === this.question().correctIndex) {
      this.correct.update((n) => n + 1);
      this.streak.update((n) => n + 1);
      this.bestStreak.update((best) => Math.max(best, this.streak()));
      this.score.update((s) => s + 100 + this.secondsLeft() * 5 + (this.streak() - 1) * 20);
    } else {
      this.incorrect.update((n) => n + 1);
      this.streak.set(0);
    }

    this.phase.set('feedback');
    if (this.isLast()) this.save();
  }

  next(): void {
    if (this.phase() !== 'feedback') return;

    if (this.isLast()) {
      this.phase.set('finished');
      return;
    }

    this.index.update((i) => i + 1);
    this.showQuestion();
  }

  optionClass(option: number): string {
    if (this.phase() !== 'feedback') return 'border-slate-700 hover:border-uco-gold';
    if (option === this.question().correctIndex) return 'border-emerald-400 bg-emerald-500/20';
    if (option === this.selected()) return 'border-red-400 bg-red-500/20';
    return 'border-slate-800 opacity-50';
  }

  private showQuestion(): void {
    this.stopTimer();
    this.selected.set(null);
    this.secondsLeft.set(QUESTION_SECONDS);
    this.phase.set('playing');

    this.timerId = setInterval(() => {
      this.secondsLeft.update((s) => s - 1);
      if (this.secondsLeft() <= 0) this.answer(null);
    }, 1000);
  }

  private stopTimer(): void {
    clearInterval(this.timerId);
  }

  private save(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    this.attempts.addAttempt({
      studentId: user.id,
      studentName: user.name,
      totalQuestions: this.total,
      correct: this.correct(),
      bestStreak: this.bestStreak(),
    });
  }
}