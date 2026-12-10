export type GradeStatus = 'outstanding' | 'passed' | 'failed';

/** Respuesta dada en un intento, con copia de la pregunta para que el docente la pueda revisar. */
export interface AttemptAnswer {
  questionId: string;
  category: string;
  text: string;
  options: string[];
  correctIndex: number;
  /** Opción elegida; null si se acabó el tiempo. */
  selected: number | null;
  explanation?: string;
}

export interface Attempt {
  id: string;
  studentId: string;
  studentName: string;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  bestStreak: number;
  createdAt: string;
  /** Detalle de respuestas (los intentos antiguos o manuales no lo tienen). */
  answers?: AttemptAnswer[];
  teacherGrade?: number;
  teacherComment?: string;
}