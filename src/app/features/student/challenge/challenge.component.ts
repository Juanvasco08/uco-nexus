import { Component, DestroyRef, HostListener, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CATEGORY_THEMES, CategoryTheme, DEFAULT_THEME, EMPTY_QUESTION, QUESTIONS, ROUND_SIZE, pickRound, shuffleOptions,
} from '../../../core/data/questions.data';
import type { AttemptAnswer } from '../../../core/models/attempt.model';
import type { Question } from '../../../core/models/question.model';
import { AttemptService } from '../../../core/services/attempt.service';
import { AuthService } from '../../../core/services/auth.service';
import { GradingService } from '../../../core/services/grading.service';
import { StorageService } from '../../../core/services/storage.service';
import { TiltDirective } from '../../../shared/directives/tilt.directive';
import { launchConfetti } from '../../../shared/utils/confetti';
import { safePercent } from '../../../shared/utils/text.utils';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';

export const QUESTION_SECONDS = 20;
export const SHOW_IMAGES_KEY = 'uco-nexus.show-images';
export const REVIEWED_KEY = 'uco-nexus.reviewed';
const isStringList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
type Phase = 'ready' | 'playing' | 'feedback' | 'finished';

@Component({
  selector: 'app-challenge',
  imports: [RouterLink, StatCardComponent, TiltDirective],
  templateUrl: './challenge.component.html',
})
export class ChallengeComponent {
  private readonly attempts = inject(AttemptService);
  private readonly auth = inject(AuthService);
  private readonly grading = inject(GradingService);
  private readonly storage = inject(StorageService);
  private timerId?: ReturnType<typeof setInterval>;

  /** Preguntas de esta ronda (se sortean al comenzar entre las que el estudiante aún no ha visto). */
  private readonly round = signal<Question[]>([]);
  private readonly answers = signal<AttemptAnswer[]>([]);

  /** Preguntas del banco que este estudiante todavía no ha respondido. */
  readonly unseenCount = computed(() => {
    const seen = this.attempts.seenQuestionIds(this.auth.currentUser()?.id);
    return QUESTIONS.filter((q) => !seen.has(q.id)).length;
  });
  readonly bankSize = QUESTIONS.length;

  /** Modo repaso: se practican las preguntas falladas; no crea un intento ni cambia la nota. */
  readonly reviewMode = signal(false);
  private readonly reviewed = signal<string[]>(
    this.storage.read<string[]>(`${REVIEWED_KEY}.${this.auth.currentUser()?.id ?? ''}`, [], isStringList),
  );
  /** Preguntas que el estudiante falló la última vez que las respondió y aún no ha corregido repasando. */
  readonly missed = computed(() => {
    const uid = this.auth.currentUser()?.id;
    const latest = new Map<string, boolean>();
    const mine = this.attempts.gradedAttempts()
      .filter((a) => a.studentId === uid)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    for (const attempt of mine) {
      for (const ans of attempt.answers ?? []) latest.set(ans.questionId, ans.selected === ans.correctIndex);
    }
    const fixed = new Set(this.reviewed());
    return QUESTIONS.filter((q) => latest.get(q.id) === false && !fixed.has(q.id));
  });
  /** Tamaño de la ronda: en el panel previo es lo que se jugará; durante el juego, las preguntas sorteadas. */
  readonly total = computed(() => (this.round().length > 0 ? this.round().length : Math.min(ROUND_SIZE, this.unseenCount())));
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

  /** Sin preguntas disponibles: se muestra un estado vacío en lugar de romper la vista. */
  readonly noQuestions = QUESTIONS.length === 0;
  /** El estudiante ya vio todas las preguntas del banco. */
  readonly exhausted = computed(() => !this.noQuestions && this.unseenCount() === 0);
  readonly saved = signal(false);

  /** Preferencia del jugador: ilustraciones/imágenes activadas o desactivadas (modo "solo texto"). */
  readonly showImages = signal(this.storage.read<boolean>(SHOW_IMAGES_KEY, true, (v): v is boolean => typeof v === 'boolean'));
  private readonly imageFailed = signal(false);

  readonly question = computed(() => this.round()[this.index()] ?? EMPTY_QUESTION);
  readonly theme = computed<CategoryTheme>(
    () => CATEGORY_THEMES[this.question().theme ?? ''] ?? DEFAULT_THEME,
  );
  /** La imagen solo se pinta si existe, está activada y cargó bien. */
  readonly hasImage = computed(() => this.showImages() && !!this.question().image && !this.imageFailed());
  readonly emoji = computed(() => this.question().emoji ?? '🧠');
  readonly percentCorrect = computed(() => safePercent(this.correct(), this.total()));
  readonly ringBackground = computed(
    () => `conic-gradient(var(--color-uco-gold) ${this.percentCorrect() * 3.6}deg, rgb(255 255 255 / 0.12) 0)`,
  );
  readonly resultMessage = computed(() => {
    if (this.correct() === 0) return 'No te preocupes: cada reto es una nueva oportunidad para aprender. ¡Inténtalo otra vez!';
    switch (this.status()) {
      case 'outstanding': return '¡Extraordinario! Tu cultura general brilla como el oro UCO.';
      case 'passed': return '¡Buen trabajo! Aprobaste el reto; con otra ronda puedes mejorar tu nota.';
      default: return 'Casi lo logras. Repasa las explicaciones y vuelve a intentarlo.';
    }
  });
  readonly isLast = computed(() => this.index() >= this.total() - 1);
  readonly letters = LETTERS;
  readonly grade = computed(() => this.grading.calculateGrade(this.correct(), this.total()));
  readonly status = computed(() => this.grading.getStatus(this.grade()));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopTimer());
  }

  start(): void {
    if (this.noQuestions) return;
    const seen = this.attempts.seenQuestionIds(this.auth.currentUser()?.id);
    const next = pickRound(seen);
    if (next.length === 0) return; // no quedan preguntas nuevas
    this.reviewMode.set(false);
    this.begin(next);
  }

  /** Repaso inteligente: vuelve a plantear las preguntas falladas, con las opciones en otro orden. */
  startReview(): void {
    const list = this.missed();
    if (list.length === 0) return;
    const picked = [...list].sort(() => Math.random() - 0.5).slice(0, ROUND_SIZE).map(shuffleOptions);
    this.reviewMode.set(true);
    this.begin(picked);
  }

  private begin(next: Question[]): void {
    this.round.set(next);
    this.answers.set([]);
    this.saved.set(false);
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
    const q = this.question();
    this.answers.update((list) => [...list, {
      questionId: q.id, category: q.category, text: q.text, options: q.options,
      correctIndex: q.correctIndex, selected: option, explanation: q.explanation,
    }]);

    if (option === this.question().correctIndex) {
      if (this.reviewMode()) this.markReviewed(q.id);
      this.correct.update((n) => n + 1);
      this.streak.update((n) => n + 1);
      this.bestStreak.update((best) => Math.max(best, this.streak()));
      this.score.update((s) => s + 100 + this.secondsLeft() * 5 + (this.streak() - 1) * 20);
    } else {
      this.incorrect.update((n) => n + 1);
      this.streak.set(0);
    }

    this.phase.set('feedback');
    if (this.isLast() && !this.reviewMode()) this.save();
  }

  next(): void {
    if (this.phase() !== 'feedback') return;

    if (this.isLast()) {
      this.phase.set('finished');
      const won = this.reviewMode() ? this.correct() === this.total() : this.status() !== 'failed';
      if (won) launchConfetti(!this.reviewMode() && this.status() === 'outstanding' ? 180 : 90);
      return;
    }

    this.index.update((i) => i + 1);
    this.showQuestion();
  }

  optionClass(option: number): string {
    if (this.phase() !== 'feedback') return '';
    if (option === this.question().correctIndex) return '!border-emerald-400 !bg-emerald-500/20 animate-pop';
    if (option === this.selected()) return '!border-red-400 !bg-red-500/20 animate-shake';
    return 'opacity-45';
  }

  toggleImages(): void {
    this.showImages.update((v) => !v);
    this.storage.write(SHOW_IMAGES_KEY, this.showImages());
  }

  onImageError(): void {
    this.imageFailed.set(true);
  }

  /** Atajos: 1-4 / A-D responden, Enter o espacio avanzan. */
  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.phase() === 'playing') {
      const byNumber = Number(event.key);
      const byLetter = LETTERS.indexOf(event.key.toUpperCase());
      const option = Number.isInteger(byNumber) && byNumber >= 1 ? byNumber - 1 : byLetter;
      if (option >= 0 && option < this.question().options.length) this.answer(option);
    } else if (this.phase() === 'feedback' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      this.next();
    }
  }

  private showQuestion(): void {
    this.stopTimer();
    this.selected.set(null);
    this.imageFailed.set(false);
    this.secondsLeft.set(QUESTION_SECONDS);
    this.phase.set('playing');

    this.timerId = setInterval(() => {
      this.secondsLeft.update((s) => s - 1);
      if (this.secondsLeft() <= 0) this.answer(null);
    }, 1000);
  }

  private markReviewed(questionId: string): void {
    const uid = this.auth.currentUser()?.id;
    if (!uid || this.reviewed().includes(questionId)) return;
    const next = [...this.reviewed(), questionId];
    this.reviewed.set(next);
    this.storage.write(`${REVIEWED_KEY}.${uid}`, next);
  }

  private stopTimer(): void {
    clearInterval(this.timerId);
  }

  private save(): void {
    const user = this.auth.currentUser();
    if (!user || this.total() === 0) return;

    this.attempts.addAttempt({
      studentId: user.id,
      studentName: user.name,
      totalQuestions: this.total(),
      correct: this.correct(),
      bestStreak: this.bestStreak(),
      answers: this.answers(),
    });
    this.saved.set(true);
  }
}