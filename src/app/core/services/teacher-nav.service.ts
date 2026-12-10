import { Injectable, signal } from '@angular/core';

export type TeacherTab = 'attempts' | 'students' | 'questions' | 'leaderboard';

/** Sección activa del panel docente (la comparten el encabezado de contadores y el panel). */
@Injectable({ providedIn: 'root' })
export class TeacherNavService {
  readonly tab = signal<TeacherTab>('attempts');

  open(tab: TeacherTab): void {
    this.tab.set(tab);
  }
}
