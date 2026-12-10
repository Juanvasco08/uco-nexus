import { Injectable } from '@angular/core';
import type { GradeStatus } from '../models/attempt.model';
import { toFiniteNumber } from '../../shared/utils/text.utils';

@Injectable({ providedIn: 'root' })
export class GradingService {
  readonly maxGrade = 5;
  readonly passingGrade = 3;
  readonly outstandingGrade = 4.5;

  calculateGrade(correct: number, total: number): number {
    const safeTotal = toFiniteNumber(total);
    if (safeTotal <= 0) return 0;

    const validCorrect = Math.min(Math.max(toFiniteNumber(correct), 0), safeTotal);
    const grade = (validCorrect / safeTotal) * this.maxGrade;

    return Math.round(grade * 10) / 10;
  }

  getStatus(grade: number): GradeStatus {
    const safe = toFiniteNumber(grade);
    if (safe >= this.outstandingGrade) return 'outstanding';
    if (safe >= this.passingGrade) return 'passed';
    return 'failed';
  }
}
