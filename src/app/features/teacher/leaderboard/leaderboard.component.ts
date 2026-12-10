import { Component, computed, input } from '@angular/core';
import { StudentSummary } from '../../../shared/utils/progress.utils';
import { formatGrade } from '../../../shared/utils/text.utils';

/** Tabla de líderes: estudiantes ordenados por su mejor nota. */
@Component({
  selector: 'app-leaderboard',
  templateUrl: './leaderboard.component.html',
})
export class LeaderboardComponent {
  readonly students = input.required<StudentSummary[]>();

  readonly grade = formatGrade;
  readonly medals = ['🥇', '🥈', '🥉'];

  readonly leaderboard = computed(() =>
    [...this.students()].sort((a, b) => b.best - a.best || b.average - a.average).slice(0, 10),
  );
}
