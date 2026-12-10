import { Component, computed, input } from '@angular/core';
import { TiltDirective } from '../../directives/tilt.directive';

export type StatTone = 'neutral' | 'success' | 'danger' | 'gold';

const TONES: Record<StatTone, string> = {
  neutral: 'text-slate-100',
  success: 'text-emerald-400',
  danger: 'text-red-400',
  gold: 'text-uco-gold',
};

const ICONS: Record<StatTone, string> = {
  neutral: '🎯',
  success: '✅',
  danger: '❌',
  gold: '⭐',
};

@Component({
  selector: 'app-stat-card',
  imports: [TiltDirective],
  templateUrl: './stat-card.component.html',
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  readonly tone = input<StatTone>('neutral');
  /** Texto opcional bajo el valor cuando el contador está en cero / vacío. */
  readonly emptyHint = input('');

  readonly toneClass = computed(() => TONES[this.tone()]);
  readonly icon = computed(() => ICONS[this.tone()]);

  /** Cero, vacío o guion: se muestra atenuado para que se lea como "sin datos". */
  readonly isEmpty = computed(() => {
    const v = this.value();
    if (typeof v === 'number') return !Number.isFinite(v) || v === 0;
    const text = String(v ?? '').trim();
    return text === '' || text === '—' || text === '0' || text === '0.0';
  });

  readonly display = computed(() => {
    const v = this.value();
    if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
    return String(v ?? '').trim() || '—';
  });
}
