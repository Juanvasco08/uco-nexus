import { Component, computed, effect, inject, input, output, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl, NonNullableFormBuilder, ReactiveFormsModule, ValidatorFn, Validators,
} from '@angular/forms';
import { map } from 'rxjs';
import { AttemptService, GradedAttempt } from '../../../core/services/attempt.service';
import { GradingService } from '../../../core/services/grading.service';
import { STATUS_VIEW } from '../../../shared/status-view';
import { formatGrade, toFiniteNumber } from '../../../shared/utils/text.utils';

const minText = (min: number): ValidatorFn => (control) =>
  String(control.value ?? '').trim().length >= min ? null : { minText: true };

const hasAnswers: ValidatorFn = (group) => {
  const total = Number(group.get('correct')?.value) + Number(group.get('incorrect')?.value);
  return total > 0 ? null : { noAnswers: true };
};

const answerRules = [
  Validators.required, Validators.min(0), Validators.max(100), Validators.pattern(/^\d+$/),
];

@Component({
  selector: 'app-grade-form',
  imports: [ReactiveFormsModule],
  templateUrl: './grade-form.component.html',
})
export class GradeFormComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly attempts = inject(AttemptService);
  private readonly grading = inject(GradingService);

  readonly attempt = input<GradedAttempt | null>(null);
  readonly saved = output<void>();
  readonly cancelled = output<void>();
  readonly statusView = STATUS_VIEW;
  readonly fmt = formatGrade;

  readonly form = this.fb.group(
    {
      studentName: ['', minText(3)],
      correct: [0, answerRules],
      incorrect: [0, answerRules],
      grade: new FormControl<number | null>(null, [
        Validators.required, Validators.min(0), Validators.max(5),
      ]),
      comment: ['', minText(5)],
    },
    { validators: hasAnswers },
  );

  private readonly values = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  readonly preview = computed(() => {
    const { grade } = this.values();
    const correct = toFiniteNumber(this.values().correct);
    const incorrect = toFiniteNumber(this.values().incorrect);
    const auto = this.grading.calculateGrade(correct, correct + incorrect);
    const isValid = grade !== null && Number.isFinite(grade) && grade >= 0 && grade <= 5;
    const final = isValid ? (grade as number) : auto;
    return { auto, final, status: this.grading.getStatus(final) };
  });

  constructor() {
    effect(() => {
      const attempt = this.attempt();
      untracked(() => this.load(attempt));
    });
  }

  showError(field: 'studentName' | 'correct' | 'incorrect' | 'grade' | 'comment'): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const grade = Math.round(toFiniteNumber(value.grade) * 10) / 10;
    const comment = value.comment.trim();
    const attempt = this.attempt();

    if (attempt) {
      this.attempts.reviewAttempt(attempt.id, grade, comment);
    } else {
      this.attempts.registerGrade({
        studentName: value.studentName,
        correct: toFiniteNumber(value.correct),
        incorrect: toFiniteNumber(value.incorrect),
        grade,
        comment,
      });
      this.form.reset();
    }

    this.saved.emit();
  }

  private load(attempt: GradedAttempt | null): void {
    const evidence = [
      this.form.controls.studentName,
      this.form.controls.correct,
      this.form.controls.incorrect,
    ];

    if (!attempt) {
      evidence.forEach((control) => control.enable());
      this.form.reset();
      return;
    }

    this.form.reset({
      studentName: attempt.studentName,
      correct: attempt.correct,
      incorrect: attempt.incorrect,
      grade: attempt.finalGrade,
      comment: attempt.teacherComment ?? '',
    });
    evidence.forEach((control) => control.disable());
  }
}