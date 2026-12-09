import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ATTEMPTS_KEY, AttemptService } from '../../../core/services/attempt.service';
import { AuthService } from '../../../core/services/auth.service';
import { StudentDashboardComponent } from './student-dashboard.component';

describe('StudentDashboardComponent', () => {
  const create = async () => {
    const fixture = TestBed.createComponent(StudentDashboardComponent);
    await fixture.whenStable();
    return fixture;
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(AuthService).loginAs('student');
  });

  it('muestra solo los intentos propios', async () => {
    const fixture = await create();
    expect(fixture.componentInstance.history().length).toBe(1);
    expect(fixture.nativeElement.textContent).not.toContain('Carlos Ríos');
  });

  it('muestra la nota y el estado', async () => {
    const fixture = await create();
    expect(fixture.nativeElement.textContent).toContain('4.5');
    expect(fixture.nativeElement.textContent).toContain('Destacado');
  });

  it('muestra el ajuste del docente', async () => {
    const fixture = await create();
    TestBed.inject(AttemptService).reviewAttempt('seed-1', 3.5, 'Buen trabajo');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Buen trabajo');
    expect(fixture.nativeElement.textContent).toContain('Aprobado');
  });

  it('avisa cuando no hay intentos', async () => {
    localStorage.setItem(ATTEMPTS_KEY, '[]');
    const fixture = await create();
    expect(fixture.nativeElement.textContent).toContain('Aún no tienes intentos');
  });
});