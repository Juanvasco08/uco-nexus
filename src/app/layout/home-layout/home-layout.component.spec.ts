import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AttemptService } from '../../core/services/attempt.service';
import { AuthService } from '../../core/services/auth.service';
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
    expect(values(fixture.componentInstance)).toEqual([3, 19, 11, '3.2']);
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
});