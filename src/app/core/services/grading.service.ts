import { Injectable } from '@angular/core';
import type { GradeStatus } from '../models/attempt.model';

@Injectable({ providedIn: 'root' })
export class GradingService {
  readonly maxGrade = 5;
  readonly passingGrade = 3;
  readonly outstandingGrade = 4.5;

  calculateGrade(correct: number, total: number): number {
    if (total <= 0) return 0;

    const validCorrect = Math.min(Math.max(correct, 0), total);
    const grade = (validCorrect / total) * this.maxGrade;

    return Math.round(grade * 10) / 10;
  }

  getStatus(grade: number): GradeStatus {
    if (grade >= this.outstandingGrade) return 'outstanding';
    if (grade >= this.passingGrade) return 'passed';
    return 'failed';
  }
}