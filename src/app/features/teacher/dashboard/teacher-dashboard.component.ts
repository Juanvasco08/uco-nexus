import { Component, inject, signal } from '@angular/core';
import { AttemptService, GradedAttempt } from '../../../core/services/attempt.service';
import { STATUS_VIEW } from '../../../shared/status-view';
import { GradeFormComponent } from '../grade-form/grade-form.component';

@Component({
  selector: 'app-teacher-dashboard',
  imports: [GradeFormComponent],
  templateUrl: './teacher-dashboard.component.html',
})
export class TeacherDashboardComponent {
  private readonly attempts = inject(AttemptService);

  readonly rows = this.attempts.gradedAttempts;
  readonly selected = signal<GradedAttempt | null>(null);
  readonly statusView = STATUS_VIEW;

  restore(): void {
    if (!confirm('¿Restaurar los datos iniciales? Se perderán los cambios.')) return;
    this.attempts.reset();
    this.selected.set(null);
  }
}