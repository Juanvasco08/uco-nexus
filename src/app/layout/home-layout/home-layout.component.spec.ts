import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AttemptService } from '../../core/services/attempt.service';
import { AuthService } from '../../core/services/auth.service';
import { TeacherNavService } from '../../core/services/teacher-nav.service';
import type { UserRole } from '../../core/models/user.model';
import { HomeLayoutComponent } from './home-layout.component';

describe('HomeLayoutComponent', () => {
  const create = async (role: UserRole) => {
    TestBed.inject(AuthService).loginAs(role);
    const fixture = TestBed.createComponent(HomeLayoutComponent);
    await fixture.whenStable();
    return fixture;
  };
  const values = (component: HomeLayoutComponent) => component.counters().map((c) => c.value);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('muestra al estudiante solo sus datos', async () => {
    const fixture = await create('student');
    expect(values(fixture.componentInstance)).toEqual([1, 9, 1, '4.5']);
  });

  it('muestra al docente los datos de todos', async () => {
    const fixture = await create('teacher');
    expect(values(fixture.componentInstance)).toEqual([3, 3, '2/3', '3.2']);
  });

  it('el contador de intentos del docente abre la lista de estudiantes', async () => {
    const fixture = await create('teacher');
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance.openTeacherTab('students');
    expect(TestBed.inject(TeacherNavService).tab()).toBe('students');
  });

  it('actualiza los contadores en vivo', async () => {
    const fixture = await create('student');
    TestBed.inject(AttemptService).addAttempt({
      studentId: 'stu-1', studentName: 'Laura Gómez',
      totalQuestions: 10, correct: 10, bestStreak: 10,
    });
    await fixture.whenStable();
    expect(values(fixture.componentInstance)).toEqual([2, 19, 1, '5.0']);
  });

  it('muestra el nombre del usuario', async () => {
    const fixture = await create('teacher');
    expect(fixture.nativeElement.textContent).toContain('Andrés Mejía');
  });

  it('cierra la sesión', async () => {
    const fixture = await create('student');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance.logout();
    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('muestra ceros y guiones, sin NaN, cuando no hay intentos', async () => {
    localStorage.setItem('uco-nexus.attempts', '[]');
    const fixture = await create('student');
    expect(values(fixture.componentInstance)).toEqual([0, 0, 0, '—']);
    expect(fixture.nativeElement.textContent).not.toContain('NaN');
  });
});
