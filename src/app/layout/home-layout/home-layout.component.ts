import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AttemptService } from '../../core/services/attempt.service';
import { AuthService } from '../../core/services/auth.service';
import { TeacherNavService, TeacherTab } from '../../core/services/teacher-nav.service';
import { StatCardComponent, StatTone } from '../../shared/components/stat-card/stat-card.component';
import { formatGrade, toFiniteNumber } from '../../shared/utils/text.utils';

interface Counter {
  label: string;
  value: number | string;
  tone: StatTone;
  hint: string;
  /** Si existe, el contador del docente es un botón que abre esa sección. */
  tab?: TeacherTab;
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
  private readonly teacherNav = inject(TeacherNavService);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );
  /** Los contadores se ocultan en la pantalla de perfil. */
  readonly showCounters = computed(() => !this.url().startsWith('/profile'));

  readonly isTeacher = computed(() => this.auth.role() === 'teacher');

  /** Nombre visible y seguro aunque la sesión esté incompleta. */
  readonly displayName = computed(() => this.auth.currentUser()?.name?.trim() || 'Usuario');
  readonly initial = computed(() => this.displayName().charAt(0).toUpperCase());

  private readonly visibleAttempts = computed(() => {
    const all = this.attempts.gradedAttempts();
    if (this.isTeacher()) return all;
    return all.filter((a) => a.studentId === this.auth.currentUser()?.id);
  });

  readonly counters = computed<Counter[]>(() => {
    const list = this.visibleAttempts();

    if (this.isTeacher()) {
      const students = new Set(list.map((a) => a.studentId)).size;
      const passed = list.filter((a) => a.status !== 'failed').length;
      return [
        { label: 'Intentos', value: list.length, tone: 'neutral', hint: 'Aún sin intentos', tab: 'students' },
        { label: 'Estudiantes', value: students, tone: 'gold', hint: 'Nadie ha presentado el test', tab: 'students' },
        { label: 'Aprobados', value: list.length === 0 ? 0 : `${passed}/${list.length}`, tone: 'success', hint: 'Sin intentos aprobados' },
        {
          label: 'Promedio',
          value: list.length === 0 ? '—' : formatGrade(this.attempts.averageGrade()),
          tone: 'gold',
          hint: 'Se calcula con todos los intentos',
        },
      ];
    }

    const correct = list.reduce((sum, a) => sum + toFiniteNumber(a.correct), 0);
    const incorrect = list.reduce((sum, a) => sum + toFiniteNumber(a.incorrect), 0);
    const grade = Math.max(0, ...list.map((a) => toFiniteNumber(a.finalGrade)));

    return [
      { label: 'Intentos', value: list.length, tone: 'neutral', hint: 'Aún sin intentos' },
      { label: 'Correctas', value: correct, tone: 'success', hint: 'Sin aciertos todavía' },
      { label: 'Incorrectas', value: incorrect, tone: 'danger', hint: 'Sin errores registrados' },
      { label: 'Mejor nota', value: list.length === 0 ? '—' : formatGrade(grade), tone: 'gold', hint: 'Se calcula con tu mejor intento' },
    ];
  });

  /** Lleva al docente a una sección de su panel (por ejemplo, la lista de estudiantes). */
  openTeacherTab(tab: TeacherTab): void {
    this.teacherNav.open(tab);
    this.router.navigate(['/teacher']);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
