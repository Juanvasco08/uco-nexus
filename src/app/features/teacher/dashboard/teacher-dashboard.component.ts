import { Component, computed, inject, signal } from '@angular/core';
import { AttemptService, GradedAttempt } from '../../../core/services/attempt.service';
import { GradingService } from '../../../core/services/grading.service';
import { TeacherNavService, TeacherTab } from '../../../core/services/teacher-nav.service';
import { QUESTIONS } from '../../../core/data/questions.data';
import { STATUS_VIEW } from '../../../shared/status-view';
import { summarizeStudents } from '../../../shared/utils/progress.utils';
import { formatGrade } from '../../../shared/utils/text.utils';
import { AttemptDetailComponent } from '../attempt-detail/attempt-detail.component';
import { GradeFormComponent } from '../grade-form/grade-form.component';
import { LeaderboardComponent } from '../leaderboard/leaderboard.component';
import { QuestionBankComponent } from '../question-bank/question-bank.component';
import { StudentsPanelComponent } from '../students/students-panel.component';

@Component({
  selector: 'app-teacher-dashboard',
  imports: [
    GradeFormComponent, AttemptDetailComponent, StudentsPanelComponent, QuestionBankComponent, LeaderboardComponent,
  ],
  templateUrl: './teacher-dashboard.component.html',
})
export class TeacherDashboardComponent {
  private readonly attempts = inject(AttemptService);
  private readonly grading = inject(GradingService);
  private readonly nav = inject(TeacherNavService);

  readonly rows = this.attempts.gradedAttempts;
  readonly students = computed(() => summarizeStudents(this.rows(), (g) => this.grading.getStatus(g)));

  readonly tab = this.nav.tab;
  readonly tabs = computed<{ id: TeacherTab; icon: string; label: string; count: number | null }[]>(() => [
    { id: 'attempts', icon: '📝', label: 'Intentos', count: this.rows().length },
    { id: 'students', icon: '🎓', label: 'Estudiantes', count: this.students().length },
    { id: 'questions', icon: '❓', label: 'Preguntas', count: QUESTIONS.length },
    { id: 'leaderboard', icon: '🏆', label: 'Líderes', count: null },
  ]);

  /** Intento que se está ajustando en el formulario. */
  readonly selected = signal<GradedAttempt | null>(null);
  /** Id del intento cuyas respuestas se están viendo (se busca en vivo para no mostrar datos viejos). */
  private readonly detailId = signal<string | null>(null);
  readonly detail = computed(() => this.rows().find((r) => r.id === this.detailId()) ?? null);

  readonly query = signal('');
  readonly filteredRows = computed(() => {
    const text = this.query().trim().toLowerCase();
    return text ? this.rows().filter((r) => r.studentName.toLowerCase().includes(text)) : this.rows();
  });

  readonly statusView = STATUS_VIEW;
  readonly grade = formatGrade;

  setTab(tab: TeacherTab): void {
    this.nav.open(tab);
  }

  /** Abre la ventana con todas las respuestas de un intento. */
  openDetail(row: GradedAttempt): void {
    this.detailId.set(row.id);
  }

  closeDetail(): void {
    this.detailId.set(null);
  }

  /** Cantidad de preguntas falladas (incorrectas o sin responder) de un intento con detalle. */
  missedCount(attempt: GradedAttempt): number {
    return (attempt.answers ?? []).filter((a) => a.selected !== a.correctIndex).length;
  }

  /** Lleva el intento al formulario de ajuste de nota y sube la página para que se vea. */
  review(row: GradedAttempt): void {
    this.detailId.set(null);
    this.selected.set(row);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* entorno sin scroll */ }
    }
  }

  /* Edición rápida de la nota final directamente en la tabla */
  readonly editingId = signal<string | null>(null);
  readonly draft = signal('');
  readonly editError = signal('');

  startEdit(row: GradedAttempt): void {
    this.editingId.set(row.id);
    this.draft.set(formatGrade(row.finalGrade));
    this.editError.set('');
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editError.set('');
  }

  saveEdit(row: GradedAttempt): void {
    const value = Number(this.draft().trim().replace(',', '.'));
    if (this.draft().trim() === '' || !Number.isFinite(value) || value < 0 || value > 5) {
      this.editError.set('La nota debe estar entre 0.0 y 5.0');
      return;
    }
    this.attempts.reviewAttempt(row.id, Math.round(value * 10) / 10, row.teacherComment ?? '');
    this.cancelEdit();
  }

  restore(): void {
    if (!confirm('¿Restaurar los datos iniciales? Se perderán los cambios.')) return;
    this.attempts.reset();
    this.selected.set(null);
    this.detailId.set(null);
  }
}
