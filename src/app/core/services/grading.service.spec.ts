import { TestBed } from '@angular/core/testing';
import { GradingService } from './grading.service';

describe('GradingService', () => {
  let service: GradingService;

  beforeEach(() => {
    service = TestBed.inject(GradingService);
  });

  it.each([
    [10, 10, 5],
    [7, 10, 3.5],
    [2, 3, 3.3],
    [0, 10, 0],
  ])('con %i correctas de %i la nota es %d', (correct, total, expected) => {
    expect(service.calculateGrade(correct, total)).toBe(expected);
  });

  it('devuelve 0 si no hay preguntas', () => {
    expect(service.calculateGrade(0, 0)).toBe(0);
  });

  it('no permite notas fuera del rango', () => {
    expect(service.calculateGrade(15, 10)).toBe(5);
    expect(service.calculateGrade(-2, 10)).toBe(0);
  });

  it('clasifica la nota en los límites', () => {
    expect(service.getStatus(4.5)).toBe('outstanding');
    expect(service.getStatus(3)).toBe('passed');
    expect(service.getStatus(2.9)).toBe('failed');
  });
});