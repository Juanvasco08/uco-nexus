import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QUESTIONS } from '../../../core/data/questions.data';
import { AttemptService } from '../../../core/services/attempt.service';
import { AuthService } from '../../../core/services/auth.service';
import { ChallengeComponent, QUESTION_SECONDS } from './challenge.component';

describe('ChallengeComponent', () => {
  let component: ChallengeComponent;
  let destroy: () => void;

  const right = () => component.question().correctIndex;
  const wrong = () => (right() + 1) % 4;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(AuthService).loginAs('student');
    const fixture = TestBed.createComponent(ChallengeComponent);
    component = fixture.componentInstance;
    destroy = () => fixture.destroy();
  });

  afterEach(() => vi.useRealTimers());

  it('espera a que el estudiante comience', () => {
    expect(component.phase()).toBe('ready');
  });

  it('descuenta el tiempo', () => {
    component.start();
    vi.advanceTimersByTime(3000);
    expect(component.secondsLeft()).toBe(QUESTION_SECONDS - 3);
  });

  it('suma puntos y racha al acertar', () => {
    component.start();
    component.answer(right());
    expect(component.correct()).toBe(1);
    expect(component.streak()).toBe(1);
    expect(component.score()).toBe(200);
  });

  it('corta la racha al fallar', () => {
    component.start();
    component.answer(right());
    component.next();
    component.answer(wrong());
    expect(component.streak()).toBe(0);
    expect(component.bestStreak()).toBe(1);
  });

  it('cuenta como incorrecta si se acaba el tiempo', () => {
    component.start();
    vi.advanceTimersByTime(QUESTION_SECONDS * 1000);
    expect(component.incorrect()).toBe(1);
    expect(component.phase()).toBe('feedback');
  });

  it('ignora una segunda respuesta', () => {
    component.start();
    component.answer(right());
    component.answer(right());
    expect(component.correct()).toBe(1);
  });

  it('califica y guarda al terminar', () => {
    component.start();
    QUESTIONS.forEach(() => {
      component.answer(right());
      component.next();
    });
    expect(component.phase()).toBe('finished');
    expect(component.grade()).toBe(5);
    const saved = TestBed.inject(AttemptService).gradedAttempts();
    expect(saved.length).toBe(4);
    expect(saved[0].bestStreak).toBe(10);
  });

  it('detiene el reloj al salir', () => {
    component.start();
    destroy();
    vi.advanceTimersByTime(30000);
    expect(component.incorrect()).toBe(0);
  });
});