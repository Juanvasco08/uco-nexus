import { DatePipe } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import type { GradedAttempt } from '../../../core/services/attempt.service';
import { STATUS_VIEW } from '../../../shared/status-view';
import { StudentSummary } from '../../../shared/utils/progress.utils';
import { formatGrade } from '../../../shared/utils/text.utils';

/** Estudiantes que han presentado el test, con sus intentos desplegables. */
@Component({
  selector: 'app-students-panel',
  imports: [DatePipe],
  templateUrl: './students-panel.component.html',
})
export class StudentsPanelComponent {
  readonly students = input.required<StudentSummary[]>();
  readonly showAnswers = output<GradedAttempt>();
  readonly review = output<GradedAttempt>();

  readonly openId = signal<string | null>(null);
  readonly statusView = STATUS_VIEW;
  readonly grade = formatGrade;

  toggle(id: string): void {
    this.openId.set(this.openId() === id ? null : id);
  }

  initial(name: string): string {
    return (name.trim().charAt(0) || '?').toUpperCase();
  }

  /** Color estable por estudiante, derivado de su nombre. */
  hue(name: string): number {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return h;
  }
}
