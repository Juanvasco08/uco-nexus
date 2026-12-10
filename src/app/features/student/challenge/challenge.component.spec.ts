import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QUESTIONS, ROUND_SIZE } from '../../../core/data/questions.data';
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
    for (let i = 0; i < ROUND_SIZE; i++) {
      component.answer(right());
      component.next();
    }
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

  it('es de cultura general: cuatro opciones por pregunta', () => {
    expect(QUESTIONS.length).toBeGreaterThan(0);
    QUESTIONS.forEach((q) => {
      expect(q.options.length).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
    });
  });

  it('con 0 aciertos la nota es 0.0 y no hay NaN', () => {
    component.start();
    for (let i = 0; i < ROUND_SIZE; i++) {
      component.answer(wrong());
      component.next();
    }
    expect(component.phase()).toBe('finished');
    expect(component.grade()).toBe(0);
    expect(component.percentCorrect()).toBe(0);
    expect(component.status()).toBe('failed');
  });

  it('si la imagen falla, vuelve a la ilustración con emoji', () => {
    component.start();
    component.onImageError();
    expect(component.hasImage()).toBe(false);
    expect(component.emoji().length).toBeGreaterThan(0);
  });

  it('recuerda el modo solo texto', () => {
    component.toggleImages();
    expect(component.showImages()).toBe(false);
    expect(localStorage.getItem('uco-nexus.show-images')).toBe('false');
  });

  const playRound = (pick: () => number) => {
    component.start();
    for (let i = 0; i < component.total(); i++) {
      component.answer(pick());
      component.next();
    }
  };

  it('cada intento trae preguntas nuevas, sin repetir las ya vistas', () => {
    playRound(right);
    const first = TestBed.inject(AttemptService).gradedAttempts()[0].answers!.map((a) => a.questionId);
    expect(first.length).toBe(ROUND_SIZE);

    playRound(right);
    const second = TestBed.inject(AttemptService).gradedAttempts()[0].answers!.map((a) => a.questionId);
    expect(second.some((id) => first.includes(id))).toBe(false);
  });

  it('guarda el detalle de cada respuesta para el docente', () => {
    playRound(wrong);
    const saved = TestBed.inject(AttemptService).gradedAttempts()[0];
    expect(saved.answers!.every((a) => a.selected !== a.correctIndex)).toBe(true);
    expect(saved.answers![0].options.length).toBe(4);
  });

  it('cuando se agotan las preguntas no deja jugar de nuevo', () => {
    const rounds = Math.ceil(QUESTIONS.length / ROUND_SIZE);
    for (let r = 0; r < rounds; r++) playRound(right);
    expect(component.unseenCount()).toBe(0);
    expect(component.exhausted()).toBe(true);
    const before = TestBed.inject(AttemptService).gradedAttempts().length;
    component.start();
    expect(TestBed.inject(AttemptService).gradedAttempts().length).toBe(before);
  });
});
