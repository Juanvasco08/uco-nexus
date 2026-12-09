import type { GradeStatus } from '../core/models/attempt.model';

export const STATUS_VIEW: Record<GradeStatus, { label: string; classes: string }> = {
  outstanding: { label: 'Destacado', classes: 'bg-uco-gold/20 text-uco-gold' },
  passed: { label: 'Aprobado', classes: 'bg-emerald-500/20 text-emerald-300' },
  failed: { label: 'Reprobado', classes: 'bg-red-500/20 text-red-300' },
};