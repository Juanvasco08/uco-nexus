import { Component, computed, input, signal } from '@angular/core';
import { QUESTIONS } from '../../../core/data/questions.data';
import type { GradedAttempt } from '../../../core/services/attempt.service';
import { downloadCsv } from '../../../shared/utils/csv.utils';
import { questionStats } from '../../../shared/utils/progress.utils';

const norm = (text: string): string =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Lista completa de preguntas con sus respuestas y cómo le ha ido al grupo con cada una. */
@Component({
  selector: 'app-question-bank',
  templateUrl: './question-bank.component.html',
})
export class QuestionBankComponent {
  readonly attempts = input.required<GradedAttempt[]>();

  readonly letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  readonly showAnswers = signal(true);
  readonly category = signal('');
  readonly query = signal('');

  readonly items = QUESTIONS.map((q, i) => ({ q, n: i + 1 }));
  readonly categories = [...new Set(QUESTIONS.map((q) => q.category))].map((name) => ({
    name,
    count: QUESTIONS.filter((q) => q.category === name).length,
  }));

  readonly stats = computed(() => questionStats(this.attempts()));

  readonly filtered = computed(() => {
    const cat = this.category();
    const text = norm(this.query().trim());
    return this.items.filter(({ q }) => {
      if (cat && q.category !== cat) return false;
      if (!text) return true;
      return norm(`${q.text} ${q.options.join(' ')} ${q.category}`).includes(text);
    });
  });

  readonly total = QUESTIONS.length;

  exportCsv(): void {
    const rows: (string | number)[][] = [['N°', 'Categoría', 'Pregunta', 'A', 'B', 'C', 'D', 'Respuesta correcta', 'Explicación']];
    this.items.forEach(({ q, n }) => {
      rows.push([n, q.category, q.text, q.options[0] ?? '', q.options[1] ?? '', q.options[2] ?? '', q.options[3] ?? '',
        `${this.letters[q.correctIndex]}. ${q.options[q.correctIndex]}`, q.explanation]);
    });
    downloadCsv('banco-de-preguntas-uco-nexus.csv', rows);
  }
}
