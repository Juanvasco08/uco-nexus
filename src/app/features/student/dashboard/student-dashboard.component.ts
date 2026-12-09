import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AttemptService } from '../../../core/services/attempt.service';
import { AuthService } from '../../../core/services/auth.service';
import { STATUS_VIEW } from '../../../shared/status-view';

@Component({
  selector: 'app-student-dashboard',
  imports: [RouterLink, DatePipe],
  templateUrl: './student-dashboard.component.html',
})
export class StudentDashboardComponent {
  private readonly attempts = inject(AttemptService);
  private readonly auth = inject(AuthService);

  readonly statusView = STATUS_VIEW;

  readonly history = computed(() =>
    this.attempts
      .gradedAttempts()
      .filter((a) => a.studentId === this.auth.currentUser()?.id),
  );
}