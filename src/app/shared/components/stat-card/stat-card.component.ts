import { Component, computed, input } from '@angular/core';

export type StatTone = 'neutral' | 'success' | 'danger' | 'gold';

const TONES: Record<StatTone, string> = {
  neutral: 'text-slate-100',
  success: 'text-emerald-400',
  danger: 'text-red-400',
  gold: 'text-uco-gold',
};

@Component({
  selector: 'app-stat-card',
  templateUrl: './stat-card.component.html',
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  readonly tone = input<StatTone>('neutral');

  readonly toneClass = computed(() => TONES[this.tone()]);
}