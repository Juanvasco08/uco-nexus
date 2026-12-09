import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AttemptService } from '../../core/services/attempt.service';
import { AuthService } from '../../core/services/auth.service';
import { StatCardComponent, StatTone } from '../../shared/components/stat-card/stat-card.component';

interface Counter {
  label: string;
  value: number | string;
  tone: StatTone;
}

@Component({
  selector: 'app-home-layout',
  imports: [RouterOutlet, RouterLink, StatCardComponent],
  templateUrl: './home-layout.component.html',
})
export class HomeLayoutComponent {
  readonly auth = inject(AuthService);
  private readonly attempts = inject(AttemptService);
  private readonly router = inject(Router);

  readonly isTeacher = computed(() => this.auth.role() === 'teacher');

  private readonly visibleAttempts = computed(() => {
    const all = this.attempts.gradedAttempts();
    if (this.isTeacher()) return all;
    return all.filter((a) => a.studentId === this.auth.currentUser()?.id);
  });

  readonly counters = computed<Counter[]>(() => {
    const list = this.visibleAttempts();
    const correct = list.reduce((sum, a) => sum + a.correct, 0);
    const incorrect = list.reduce((sum, a) => sum + a.incorrect, 0);
    const grade = this.isTeacher()
      ? this.attempts.averageGrade()
      : Math.max(0, ...list.map((a) => a.finalGrade));

    return [
      { label: 'Intentos', value: list.length, tone: 'neutral' },
      { label: 'Correctas', value: correct, tone: 'success' },
      { label: 'Incorrectas', value: incorrect, tone: 'danger' },
      {
        label: this.isTeacher() ? 'Promedio' : 'Mejor nota',
        value: grade.toFixed(1),
        tone: 'gold',
      },
    ];
  });

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}