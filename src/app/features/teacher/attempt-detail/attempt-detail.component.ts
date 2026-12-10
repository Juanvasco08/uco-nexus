import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, input, output, signal } from '@angular/core';
import type { GradedAttempt } from '../../../core/services/attempt.service';
import { STATUS_VIEW } from '../../../shared/status-view';
import { formatGrade } from '../../../shared/utils/text.utils';

/** Ventana con todas las respuestas de un intento: siempre visible, sin tener que bajar la página. */
@Component({
  selector: 'app-attempt-detail',
  imports: [DatePipe],
  templateUrl: './attempt-detail.component.html',
})
export class AttemptDetailComponent {
  readonly attempt = input.required<GradedAttempt>();
  readonly closed = output<void>();
  readonly review = output<GradedAttempt>();

  readonly onlyMissed = signal(false);
  readonly letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  readonly statusView = STATUS_VIEW;
  readonly grade = formatGrade;

  readonly missed = computed(
    () => (this.attempt().answers ?? []).filter((a) => a.selected !== a.correctIndex).length,
  );

  readonly answers = computed(() =>
    (this.attempt().answers ?? [])
      .map((a, i) => ({ ...a, number: i + 1, ok: a.selected === a.correctIndex }))
      .filter((a) => !this.onlyMissed() || !a.ok),
  );

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }
}
