import { Component, computed, inject, signal } from '@angular/core';
import {
  AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn,
} from '@angular/forms';
import { Router } from '@angular/router';
import type { UserRole } from '../../../core/models/user.model';
import {
  AuthService, DEMO_PASSWORD, DEMO_USERS, LoginResult, MIN_NAME, MIN_PASSWORD, RegisterResult,
} from '../../../core/services/auth.service';
import { CleanPasteDirective } from '../../../shared/directives/clean-paste.directive';
import { TiltDirective } from '../../../shared/directives/tilt.directive';
import { cleanEmail, cleanName, cleanPassword, isEmail } from '../../../shared/utils/text.utils';

type Mode = 'login' | 'register';
type LoginField = 'email' | 'password';
type RegisterField = 'name' | 'email' | 'password' | 'confirm';

/* Los validadores trabajan sobre el valor ya limpio: un espacio invisible al pegar no rompe nada. */
const emailRule: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  isEmail(c.value) ? null : { email: true };

const passwordRule: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  cleanPassword(c.value).length >= MIN_PASSWORD ? null : { minlength: true };

const nameRule: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  cleanName(c.value).length >= MIN_NAME ? null : { minlength: true };

const confirmRule: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const pass = cleanPassword(group.get('password')?.value);
  const confirm = cleanPassword(group.get('confirm')?.value);
  return pass === confirm ? null : { mismatch: true };
};

const LOGIN_MESSAGES: Record<Exclude<LoginResult, 'ok'>, string> = {
  empty: 'Escribe tu correo y tu clave para continuar.',
  'unknown-email':
    'Correo o clave incorrectos. No encontramos una cuenta con ese correo; si eres nuevo, usa «Registrarse».',
  'wrong-password':
    'Correo o clave incorrectos. Revisa las mayúsculas y minúsculas de la clave: se distinguen exactamente.',
};

const REGISTER_MESSAGES: Record<Exclude<RegisterResult, 'ok'>, string> = {
  'invalid-name': `Escribe tu nombre completo (mínimo ${MIN_NAME} letras).`,
  'invalid-email': 'Escribe un correo válido, por ejemplo nombre@correo.com.',
  'weak-password': `La clave debe tener al menos ${MIN_PASSWORD} caracteres.`,
  mismatch: 'Las dos claves no coinciden. Vuelve a escribirlas o pégalas de nuevo.',
  'email-taken': 'Ese correo ya tiene una cuenta. Prueba iniciando sesión.',
};

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CleanPasteDirective, TiltDirective],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<Mode>('login');
  readonly errorMessage = signal('');
  readonly infoMessage = signal('');
  readonly showPassword = signal(false);
  readonly copied = signal('');

  readonly demos: { role: UserRole; label: string; icon: string; email: string; password: string }[] = [
    { role: 'student', label: 'Credencial de prueba del estudiante', icon: '🎒', email: DEMO_USERS.student.email, password: DEMO_PASSWORD },
    { role: 'teacher', label: 'Credencial de prueba del docente', icon: '🧑‍🏫', email: DEMO_USERS.teacher.email, password: DEMO_PASSWORD },
  ];

  readonly form = this.fb.group({
    email: ['', [emailRule]],
    password: ['', [passwordRule]],
  });

  readonly registerForm = this.fb.group(
    {
      name: ['', [nameRule]],
      email: ['', [emailRule]],
      password: ['', [passwordRule]],
      confirm: [''],
    },
    { validators: confirmRule },
  );

  /** Fortaleza de la clave en registro (0–4), solo orientativa. */
  readonly strength = signal(0);
  readonly strengthLabel = computed(
    () => ['Muy débil', 'Débil', 'Aceptable', 'Buena', 'Excelente'][this.strength()] ?? 'Muy débil',
  );

  constructor() {
    this.registerForm.controls.password.valueChanges.subscribe((v) => this.strength.set(this.score(v)));
  }

  setMode(mode: Mode): void {
    if (this.mode() === mode) return;
    this.mode.set(mode);
    this.errorMessage.set('');
    this.infoMessage.set('');
    this.showPassword.set(false);
  }

  toggleVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  showError(field: LoginField): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  showRegisterError(field: RegisterField): boolean {
    const control = this.registerForm.controls[field];
    if (field === 'confirm') {
      return control.touched && this.registerForm.hasError('mismatch');
    }
    return control.invalid && control.touched;
  }

  submit(): void {
    this.errorMessage.set('');
    this.infoMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();
    const result = this.auth.attemptLogin(cleanEmail(email), cleanPassword(password));

    if (result !== 'ok') {
      this.errorMessage.set(LOGIN_MESSAGES[result]);
      return;
    }

    this.goHome();
  }

  register(): void {
    this.errorMessage.set('');
    this.infoMessage.set('');

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, email, password, confirm } = this.registerForm.getRawValue();
    const result = this.auth.register({ name, email, password, confirm });

    if (result !== 'ok') {
      this.errorMessage.set(REGISTER_MESSAGES[result]);
      return;
    }

    this.goHome();
  }

  quickAccess(role: UserRole): void {
    this.auth.loginAs(role);
    this.goHome();
  }

  /** Copia un texto al portapapeles y muestra "¡Copiado!" un instante. */
  async copy(key: string, text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(key);
      setTimeout(() => this.copied.set(''), 1600);
    } catch {
      this.copied.set('');
    }
  }

  /** Pone las credenciales de prueba en el formulario para que solo falte pulsar «Entrar». */
  fillDemo(role: UserRole): void {
    const demo = this.demos.find((d) => d.role === role);
    if (!demo) return;
    this.errorMessage.set('');
    this.form.setValue({ email: demo.email, password: demo.password });
    this.form.markAsUntouched();
  }

  private score(value: string): number {
    const p = cleanPassword(value);
    if (!p) return 0;
    let s = 0;
    if (p.length >= MIN_PASSWORD) s++;
    if (p.length >= 10) s++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
    return Math.min(s, 4);
  }

  private goHome(): void {
    this.router.navigate([`/${this.auth.role()}`]);
  }
}
