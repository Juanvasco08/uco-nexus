import { TestBed } from '@angular/core/testing';
import { AttemptService } from '../../../core/services/attempt.service';
import { TeacherDashboardComponent } from './teacher-dashboard.component';

describe('TeacherDashboardComponent', () => {
  const create = async () => {
    const fixture = TestBed.createComponent(TeacherDashboardComponent);
    await fixture.whenStable();
    return fixture;
  };

  beforeEach(() => localStorage.clear());

  it('lista a todos los estudiantes', async () => {
    const text = (await create()).nativeElement.textContent;
    expect(text).toContain('Laura Gómez');
    expect(text).toContain('Carlos Ríos');
    expect(text).toContain('Mariana López');
  });

  it('abre el formulario al revisar', async () => {
    const fixture = await create();
    fixture.nativeElement.querySelector('tbody button').click();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Ajustar nota');
  });

  it('restaura los datos si se confirma', async () => {
    const attempts = TestBed.inject(AttemptService);
    attempts.reviewAttempt('seed-3', 5, 'Cambio');
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    (await create()).componentInstance.restore();
    expect(attempts.gradedAttempts()[2].finalGrade).toBe(2);
    confirmSpy.mockRestore();
  });
});