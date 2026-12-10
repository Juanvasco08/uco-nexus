import { Injectable, computed, effect, inject, signal } from '@angular/core';
import type { RegisteredUser, User, UserRole } from '../models/user.model';
import { cleanEmail, cleanName, cleanPassword, isEmail } from '../../shared/utils/text.utils';
import { StorageService } from './storage.service';

export const SESSION_KEY = 'uco-nexus.session';
export const USERS_KEY = 'uco-nexus.users';
export const DEMO_PROFILES_KEY = 'uco-nexus.demo-profiles';
export const DEMO_PASSWORD = 'uco2026';
export const MIN_PASSWORD = 6;
export const MIN_NAME = 3;

export const DEMO_USERS: Record<UserRole, User> = {
  student: { id: 'stu-1', name: 'Laura Gómez', email: 'estudiante@uco.test', role: 'student' },
  teacher: { id: 'tea-1', name: 'Andrés Mejía', email: 'docente@uco.test', role: 'teacher' },
};

export type LoginResult = 'ok' | 'empty' | 'unknown-email' | 'wrong-password';
export type RegisterResult =
  | 'ok' | 'invalid-name' | 'invalid-email' | 'weak-password' | 'mismatch' | 'email-taken';

export type UpdateNameResult = 'ok' | 'invalid-name' | 'no-session';
export type ChangePasswordResult =
  | 'ok' | 'empty' | 'wrong-current' | 'weak-password' | 'mismatch' | 'same-password' | 'no-session';

/** Cambios que una cuenta de demostración guarda aparte (nombre y clave nuevos). */
interface DemoOverride {
  name?: string;
  passwordHash?: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirm?: string;
}

const isRole = (v: unknown): v is UserRole => v === 'student' || v === 'teacher';
const isNonEmptyString = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

export function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false;
  const u = value as Record<string, unknown>;
  return isNonEmptyString(u['id']) && isNonEmptyString(u['name']) && isNonEmptyString(u['email']) && isRole(u['role']);
}

function isRegisteredUser(value: unknown): value is RegisteredUser {
  if (!isUser(value)) return false;
  return isNonEmptyString((value as unknown as Record<string, unknown>)['passwordHash']);
}

const isOverrideMap = (v: unknown): v is Record<string, DemoOverride> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isRegisteredList = (value: unknown): value is RegisteredUser[] => Array.isArray(value);

/**
 * Huella determinista (cyrb53) con sal por correo. Es solo para esta demo académica:
 * evita guardar la clave en texto plano, pero NO sustituye un backend con hash seguro.
 */
export function hashPassword(email: string, password: string): string {
  const input = `uco-nexus|${cleanEmail(email)}|${password}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(StorageService);

  private readonly user = signal<User | null>(
    this.storage.read<User | null>(SESSION_KEY, null, (v): v is User => isUser(v)),
  );

  private readonly registered = signal<RegisteredUser[]>(
    this.storage.read<RegisteredUser[]>(USERS_KEY, [], isRegisteredList).filter(isRegisteredUser),
  );

  private readonly demoOverrides = signal<Record<string, DemoOverride>>(
    this.storage.read<Record<string, DemoOverride>>(DEMO_PROFILES_KEY, {}, isOverrideMap),
  );

  readonly currentUser = this.user.asReadonly();
  readonly isLoggedIn = computed(() => this.user() !== null);
  readonly role = computed(() => this.user()?.role ?? null);
  readonly registeredCount = computed(() => this.registered().length);
  /** Fecha de creación de la cuenta (las cuentas de demostración no la tienen). */
  readonly memberSince = computed(() => {
    const email = this.user()?.email;
    return this.registered().find((u) => u.email === email)?.createdAt ?? null;
  });

  constructor() {
    effect(() => {
      const user = this.user();
      if (user) {
        this.storage.write(SESSION_KEY, user);
      } else {
        this.storage.remove(SESSION_KEY);
      }
    });
  }

  /** Inicia sesión. Devuelve el motivo exacto si falla, para mostrar mensajes claros. */
  attemptLogin(email: string, password: string): LoginResult {
    const normalized = cleanEmail(email);
    const pass = cleanPassword(password);
    if (!normalized || !pass) return 'empty';

    const demo = Object.values(DEMO_USERS).find((u) => u.email === normalized);
    if (demo) {
      if (!this.passwordMatches(normalized, pass)) return 'wrong-password';
      this.user.set(this.demoUser(demo.role));
      return 'ok';
    }

    const found = this.registered().find((u) => u.email === normalized);
    if (!found) return 'unknown-email';
    if (found.passwordHash !== hashPassword(normalized, pass)) return 'wrong-password';

    const { passwordHash: _hash, createdAt: _created, ...publicUser } = found;
    this.user.set(publicUser);
    return 'ok';
  }

  login(email: string, password: string): boolean {
    return this.attemptLogin(email, password) === 'ok';
  }

  /** Crea una cuenta de estudiante nueva e inicia sesión con ella. */
  register(data: RegisterData): RegisterResult {
    const name = cleanName(data.name);
    const email = cleanEmail(data.email);
    const password = cleanPassword(data.password);

    if (name.length < MIN_NAME) return 'invalid-name';
    if (!isEmail(email)) return 'invalid-email';
    if (password.length < MIN_PASSWORD) return 'weak-password';
    if (data.confirm !== undefined && cleanPassword(data.confirm) !== password) return 'mismatch';

    const taken =
      Object.values(DEMO_USERS).some((u) => u.email === email) ||
      this.registered().some((u) => u.email === email);
    if (taken) return 'email-taken';

    const created: RegisteredUser = {
      id: `usr-${crypto.randomUUID()}`,
      name,
      email,
      role: 'student',
      passwordHash: hashPassword(email, password),
      createdAt: new Date().toISOString(),
    };

    const next = [...this.registered(), created];
    this.registered.set(next);
    this.storage.write(USERS_KEY, next);

    this.user.set({ id: created.id, name: created.name, email: created.email, role: created.role });
    return 'ok';
  }

  loginAs(role: UserRole): void {
    this.user.set(this.demoUser(role));
  }

  /** Cambia el nombre visible de la cuenta actual (el correo no se puede cambiar: es el usuario de ingreso). */
  updateName(value: string): UpdateNameResult {
    const current = this.user();
    if (!current) return 'no-session';
    const name = cleanName(value);
    if (name.length < MIN_NAME) return 'invalid-name';

    if (this.isDemo(current.email)) {
      this.saveOverride(current.email, { name });
    } else {
      const next = this.registered().map((u) => (u.email === current.email ? { ...u, name } : u));
      this.registered.set(next);
      this.storage.write(USERS_KEY, next);
    }
    this.user.set({ ...current, name });
    return 'ok';
  }

  /** Cambia la contraseña de la cuenta actual comprobando primero la contraseña vigente. */
  changePassword(currentPassword: string, newPassword: string, confirm: string): ChangePasswordResult {
    const current = this.user();
    if (!current) return 'no-session';

    const oldPass = cleanPassword(currentPassword);
    const next = cleanPassword(newPassword);
    if (!oldPass || !next) return 'empty';
    if (!this.passwordMatches(current.email, oldPass)) return 'wrong-current';
    if (next.length < MIN_PASSWORD) return 'weak-password';
    if (cleanPassword(confirm) !== next) return 'mismatch';
    if (next === oldPass) return 'same-password';

    const passwordHash = hashPassword(current.email, next);
    if (this.isDemo(current.email)) {
      this.saveOverride(current.email, { passwordHash });
    } else {
      const list = this.registered().map((u) => (u.email === current.email ? { ...u, passwordHash } : u));
      this.registered.set(list);
      this.storage.write(USERS_KEY, list);
    }
    return 'ok';
  }

  logout(): void {
    this.user.set(null);
  }

  private isDemo(email: string): boolean {
    return Object.values(DEMO_USERS).some((u) => u.email === email);
  }

  private demoUser(role: UserRole): User {
    const base = DEMO_USERS[role];
    const name = this.demoOverrides()[base.email]?.name;
    return name ? { ...base, name } : base;
  }

  private saveOverride(email: string, patch: DemoOverride): void {
    const next = { ...this.demoOverrides(), [email]: { ...this.demoOverrides()[email], ...patch } };
    this.demoOverrides.set(next);
    this.storage.write(DEMO_PROFILES_KEY, next);
  }

  /** ¿La contraseña indicada es la vigente de esa cuenta? */
  private passwordMatches(email: string, password: string): boolean {
    if (this.isDemo(email)) {
      const custom = this.demoOverrides()[email]?.passwordHash;
      return custom ? custom === hashPassword(email, password) : password === DEMO_PASSWORD;
    }
    const found = this.registered().find((u) => u.email === email);
    return !!found && found.passwordHash === hashPassword(email, password);
  }
}
