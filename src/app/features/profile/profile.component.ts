import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AttemptService } from '../../core/services/attempt.service';
import { AuthService, ChangePasswordResult, UpdateNameResult } from '../../core/services/auth.service';
import { CleanPasteDirective } from '../../shared/directives/clean-paste.directive';
import { categoryStats, computeProgress, summarizeStudents } from '../../shared/utils/progress.utils';
import { formatGrade } from '../../shared/utils/text.utils';
import { GradingService } from '../../core/services/grading.service';

interface Notice { ok: boolean; text: string }

const NAME_MESSAGES: Record<UpdateNameResult, string> = {
  ok: '¡Nombre actualizado!',
  'invalid-name': 'El nombre debe tener al menos 3 letras.',
  'no-session': 'Tu sesión expiró. Vuelve a ingresar.',
};

const PASSWORD_MESSAGES: Record<ChangePasswordResult, string> = {
  ok: '¡Contraseña actualizada! Úsala la próxima vez que ingreses.',
  empty: 'Completa la contraseña actual y la nueva.',
  'wrong-current': 'La contraseña actual no es correcta.',
  'weak-password': 'La nueva contraseña debe tener al menos 6 caracteres.',
  mismatch: 'La confirmación no coincide con la nueva contraseña.',
  'same-password': 'La nueva contraseña debe ser distinta de la actual.',
  'no-session': 'Tu sesión expiró. Vuelve a ingresar.',
};

@Component({
  selector: 'app-profile',
  imports: [RouterLink, DatePipe, CleanPasteDirective],
  templateUrl: './profile.component.html',
})
export class ProfileComponent {
  private readonly auth = inject(AuthService);
  private readonly attempts = inject(AttemptService);
  private readonly grading = inject(GradingService);
  private readonly router = inject(Router);

  readonly user = this.auth.currentUser;
  readonly isTeacher = computed(() => this.auth.role() === 'teacher');
  readonly memberSince = this.auth.memberSince;
  readonly initial = computed(() => (this.user()?.name?.trim().charAt(0) || '?').toUpperCase());
  readonly grade = formatGrade;

  /* Nombre */
  readonly name = signal(this.user()?.name ?? '');
  readonly nameNotice = signal<Notice | null>(null);

  /* Contraseña */
  readonly passwordOpen = signal(false);
  readonly current = signal('');
  readonly next = signal('');
  readonly confirm = signal('');
  readonly showPasswords = signal(false);
  readonly passwordNotice = signal<Notice | null>(null);

  /** Fuerza de la nueva contraseña: 0 (vacía) a 4. */
  readonly strength = computed(() => {
    const p = this.next();
    if (!p) return 0;
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) score++;
    return Math.max(1, score);
  });
  readonly strengthLabel = computed(() => ['', 'Débil', 'Aceptable', 'Buena', 'Excelente'][this.strength()]);
  readonly strengthTone = computed(() => ['', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500', 'bg-uco-gold'][this.strength()]);

  /* Datos del estudiante (nivel, insignias, dominio) o del docente (resumen del grupo) */
  private readonly mine = computed(() =>
    this.attempts.gradedAttempts().filter((a) => a.studentId === this.user()?.id),
  );
  readonly progress = computed(() => computeProgress(this.mine()));
  readonly categories = computed(() => categoryStats(this.mine()));
  readonly bestGrade = computed(() => Math.max(0, ...this.mine().map((a) => a.finalGrade)));
  readonly attemptCount = computed(() => this.mine().length);

  readonly groupStudents = computed(() => summarizeStudents(this.attempts.gradedAttempts(), (g) => this.grading.getStatus(g)).length);
  readonly groupAttempts = computed(() => this.attempts.gradedAttempts().length);
  readonly groupAverage = this.attempts.averageGrade;
  readonly reviewed = computed(() => this.attempts.gradedAttempts().filter((a) => a.teacherGrade !== undefined).length);

  saveName(): void {
    const result = this.auth.updateName(this.name());
    if (result === 'ok') {
      const user = this.user();
      if (user && !this.isTeacher()) this.attempts.renameStudent(user.id, user.name);
      this.name.set(user?.name ?? this.name());
    }
    this.nameNotice.set({ ok: result === 'ok', text: NAME_MESSAGES[result] });
  }

  savePassword(): void {
    const result = this.auth.changePassword(this.current(), this.next(), this.confirm());
    this.passwordNotice.set({ ok: result === 'ok', text: PASSWORD_MESSAGES[result] });
    if (result === 'ok') {
      this.current.set('');
      this.next.set('');
      this.confirm.set('');
      this.passwordOpen.set(false);
    }
  }

  cancelPassword(): void {
    this.passwordOpen.set(false);
    this.current.set('');
    this.next.set('');
    this.confirm.set('');
    this.passwordNotice.set(null);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
