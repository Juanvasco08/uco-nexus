import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AttemptService } from '../../../core/services/attempt.service';
import { AuthService } from '../../../core/services/auth.service';
import { TiltDirective } from '../../../shared/directives/tilt.directive';
import { QUESTIONS } from '../../../core/data/questions.data';
import { STATUS_VIEW } from '../../../shared/status-view';
import { computeProgress } from '../../../shared/utils/progress.utils';
import { formatGrade, safePercent } from '../../../shared/utils/text.utils';

@Component({
  selector: 'app-student-dashboard',
  imports: [RouterLink, DatePipe, TiltDirective],
  templateUrl: './student-dashboard.component.html',
})
export class StudentDashboardComponent {
  private readonly attempts = inject(AttemptService);
  private readonly auth = inject(AuthService);

  readonly statusView = STATUS_VIEW;
  readonly percent = safePercent;
  readonly grade = formatGrade;

  readonly firstName = computed(() => this.auth.currentUser()?.name?.trim().split(' ')[0] ?? '');

  readonly bankSize = QUESTIONS.length;
  readonly unseenCount = computed(() => {
    const seen = this.attempts.seenQuestionIds(this.auth.currentUser()?.id);
    return QUESTIONS.filter((q) => !seen.has(q.id)).length;
  });

  readonly history = computed(() =>
    this.attempts
      .gradedAttempts()
      .filter((a) => a.studentId === this.auth.currentUser()?.id),
  );

  readonly progress = computed(() => computeProgress(this.history()));
}
