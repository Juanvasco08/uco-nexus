import { TestBed } from '@angular/core/testing';
import { ATTEMPTS_KEY, AttemptService } from './attempt.service';

describe('AttemptService', () => {
  let service: AttemptService;
  const newAttempt = {
    studentId: 'stu-9', studentName: 'Prueba',
    totalQuestions: 10, correct: 8, bestStreak: 5,
  };

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(AttemptService);
  });

  it('carga los datos semilla', () => {
    expect(service.gradedAttempts().length).toBe(3);
  });

  it('calcula los valores derivados', () => {
    expect(service.totalCorrect()).toBe(19);
    expect(service.totalIncorrect()).toBe(11);
    expect(service.averageGrade()).toBe(3.2);
    expect(service.passedCount()).toBe(2);
  });

  it('agrega un intento y lo califica', () => {
    service.addAttempt(newAttempt);
    const first = service.gradedAttempts()[0];
    expect(first.incorrect).toBe(2);
    expect(first.autoGrade).toBe(4);
  });

  it('permite al docente ajustar la nota', () => {
    service.reviewAttempt('seed-3', 3.5, 'Mejoró en la sustentación');
    const reviewed = service.gradedAttempts().find((a) => a.id === 'seed-3');
    expect(reviewed?.autoGrade).toBe(2);
    expect(reviewed?.finalGrade).toBe(3.5);
    expect(reviewed?.status).toBe('passed');
  });

  it('rechaza notas fuera de rango', () => {
    expect(() => service.reviewAttempt('seed-1', 5.5)).toThrow(RangeError);
  });

  it('guarda los cambios en LocalStorage', () => {
    service.addAttempt(newAttempt);
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem(ATTEMPTS_KEY)!).length).toBe(4);
  });

  it('restaura los datos iniciales', () => {
    service.addAttempt(newAttempt);
    service.reset();
    expect(service.gradedAttempts().length).toBe(3);
  });

    it('registra una nota manual a un estudiante existente', () => {
    service.registerGrade({
      studentName: 'laura gómez', correct: 8, incorrect: 2, grade: 4.2, comment: 'Taller',
    });
    const first = service.gradedAttempts()[0];
    expect(first.studentId).toBe('stu-1');
    expect(first.finalGrade).toBe(4.2);
  });

  it('no registra una nota inválida', () => {
    expect(() =>
      service.registerGrade({
        studentName: 'Ana', correct: 1, incorrect: 0, grade: 9, comment: 'Error',
      }),
    ).toThrow(RangeError);
    expect(service.gradedAttempts().length).toBe(3);
  });
});

