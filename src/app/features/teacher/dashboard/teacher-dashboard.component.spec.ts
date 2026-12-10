import { TestBed } from '@angular/core/testing';
import { QUESTIONS } from '../../../core/data/questions.data';
import { AttemptService } from '../../../core/services/attempt.service';
import { TeacherNavService } from '../../../core/services/teacher-nav.service';
import { TeacherDashboardComponent } from './teacher-dashboard.component';

describe('TeacherDashboardComponent', () => {
  const create = async () => {
    const fixture = TestBed.createComponent(TeacherDashboardComponent);
    await fixture.whenStable();
    return fixture;
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.inject(TeacherNavService).open('attempts');
  });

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

  it('muestra un estado vacío útil cuando no hay intentos', async () => {
    localStorage.setItem('uco-nexus.attempts', '[]');
    const fixture = await create();
    expect(fixture.nativeElement.textContent).toContain('No hay intentos registrados');
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('muestra al docente en cuáles preguntas se equivocó el estudiante', async () => {
    TestBed.inject(AttemptService).addAttempt({
      studentId: 'stu-9', studentName: 'Prueba', totalQuestions: 2, correct: 1, bestStreak: 1,
      answers: [
        { questionId: 'a', category: 'Geografía', text: '¿Capital de Australia?', options: ['Sídney', 'Canberra'], correctIndex: 1, selected: 0 },
        { questionId: 'b', category: 'Ciencia', text: '¿Planeta rojo?', options: ['Marte', 'Venus'], correctIndex: 0, selected: 0 },
      ],
    });
    const fixture = await create();
    const buttons = fixture.nativeElement.querySelectorAll('tbody tr:first-child button');
    buttons[1].click();
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Se equivocó');
    expect(text).toContain('Acertó');
    expect(text).toContain('Ver solo las falladas (1)');
  });

  it('los intentos de ejemplo traen respuestas para revisar', async () => {
    const fixture = await create();
    fixture.componentInstance.openDetail(fixture.componentInstance.rows()[0]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('(correcta)');
  });

  it('avisa cuando una nota manual no tiene detalle', async () => {
    TestBed.inject(AttemptService).registerGrade({ studentName: 'Nota Manual', correct: 3, incorrect: 1, grade: 4, comment: 'Registrada' });
    const fixture = await create();
    fixture.componentInstance.openDetail(fixture.componentInstance.rows()[0]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('no tiene detalle de respuestas');
  });

  it('muestra los estudiantes que presentaron el test', async () => {
    const fixture = await create();
    fixture.componentInstance.setTab('students');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Estudiantes que presentaron el test');
    expect(fixture.componentInstance.students().length).toBe(3);
  });

  it('lista todas las preguntas del banco con sus respuestas', async () => {
    const fixture = await create();
    fixture.componentInstance.setTab('questions');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Banco de preguntas');
    expect(fixture.nativeElement.querySelectorAll('app-question-bank ol > li').length).toBe(QUESTIONS.length);
  });

  it('permite editar la nota de cada estudiante en la tabla', async () => {
    const fixture = await create();
    const component = fixture.componentInstance;
    const row = component.rows()[2];
    component.startEdit(row);
    component.draft.set('4,2');
    component.saveEdit(row);
    expect(TestBed.inject(AttemptService).gradedAttempts()[2].finalGrade).toBe(4.2);
    component.startEdit(row);
    component.draft.set('9');
    component.saveEdit(row);
    expect(component.editError()).toContain('entre 0.0 y 5.0');
  });
});
