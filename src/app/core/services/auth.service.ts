import { Injectable, computed, effect, inject, signal } from '@angular/core';
import type { User, UserRole } from '../models/user.model';
import { StorageService } from './storage.service';

export const SESSION_KEY = 'uco-nexus.session';
export const DEMO_PASSWORD = 'uco2026';

export const DEMO_USERS: Record<UserRole, User> = {
  student: { id: 'stu-1', name: 'Laura Gómez', email: 'estudiante@uco.test', role: 'student' },
  teacher: { id: 'tea-1', name: 'Andrés Mejía', email: 'docente@uco.test', role: 'teacher' },
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(StorageService);

  private readonly user = signal<User | null>(
    this.storage.read<User | null>(SESSION_KEY, null),
  );

  readonly currentUser = this.user.asReadonly();
  readonly isLoggedIn = computed(() => this.user() !== null);
  readonly role = computed(() => this.user()?.role ?? null);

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

  login(email: string, password: string): boolean {
    const normalized = email.trim().toLowerCase();
    const found = Object.values(DEMO_USERS).find((u) => u.email === normalized);

    if (!found || password !== DEMO_PASSWORD) return false;

    this.user.set(found);
    return true;
  }

  loginAs(role: UserRole): void {
    this.user.set(DEMO_USERS[role]);
  }

  logout(): void {
    this.user.set(null);
  }
}