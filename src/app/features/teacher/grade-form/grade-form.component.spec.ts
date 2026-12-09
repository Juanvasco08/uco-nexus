import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AttemptService } from '../../../core/services/attempt.service';
import { GradeFormComponent } from './grade-form.component';

describe('GradeFormComponent', () => {
  let fixture: ComponentFixture<GradeFormComponent>;
  let component: GradeFormComponent;
  let attempts: AttemptService;

  const valid = {
    studentName: 'Ana Ruiz', correct: 8, incorrect: 2, grade: 4, comment: 'Buen taller',
  };

  beforeEach(async () => {
    localStorage.clear();
    attempts = TestBed.inject(AttemptService);
    fixture = TestBed.createComponent(GradeFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('no guarda un formulario vacío', () => {
    component.submit();
    expect(component.form.invalid).toBe(true);
    expect(attempts.gradedAttempts().length).toBe(3);
  });

  it('rechaza notas mayores a 5', () => {
    component.form.setValue({ ...valid, grade: 5.5 });
    expect(component.form.controls.grade.invalid).toBe(true);
  });

  it('actualiza la vista previa en vivo', () => {
    component.form.patchValue({ correct: 8, incorrect: 2 });
    expect(component.preview().auto).toBe(4);
  });

  it('registra una nota nueva', () => {
    component.form.setValue(valid);
    component.submit();
    expect(attempts.gradedAttempts().length).toBe(4);
  });

  it('ajusta un intento existente', async () => {
    const target = attempts.gradedAttempts().find((a) => a.id === 'seed-3')!;
    fixture.componentRef.setInput('attempt', target);
    await fixture.whenStable();
    expect(component.form.controls.studentName.disabled).toBe(true);

    component.form.patchValue({ grade: 3.5, comment: 'Buena sustentación' });
    component.submit();
    const updated = attempts.gradedAttempts().find((a) => a.id === 'seed-3');
    expect(updated?.finalGrade).toBe(3.5);
  });
});