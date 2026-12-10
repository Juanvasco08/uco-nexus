/**
 * Utilidades de texto y números compartidas.
 * Todo es puro y seguro ante valores vacíos, nulos o corruptos.
 */

/** Caracteres invisibles que suelen colarse al copiar/pegar (ancho cero, BOM, guion blando, marcas de dirección). */
const INVISIBLE = /[\u00AD\u200B-\u200F\u2028\u2029\u202A-\u202E\u2060-\u2064\uFEFF]/g;
/** Cualquier espacio Unicode (NBSP, espacios finos, saltos de línea, tabs…). */
const EDGE_SPACES = /^[\s\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+|[\s\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+$/g;

/** Quita caracteres invisibles y espacios en los extremos. Respeta mayúsculas, minúsculas y espacios internos. */
export function cleanPasted(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.normalize('NFC').replace(INVISIBLE, '').replace(EDGE_SPACES, '');
}

/** Correo normalizado: limpio y en minúsculas. */
export function cleanEmail(value: unknown): string {
  return cleanPasted(value).replace(/\s+/g, '').toLowerCase();
}

/** Contraseña normalizada: respeta exactamente mayúsculas/minúsculas; solo quita invisibles y espacios de los extremos. */
export function cleanPassword(value: unknown): string {
  return cleanPasted(value);
}

/** Nombre: limpio y con espacios internos colapsados. */
export function cleanName(value: unknown): string {
  return cleanPasted(value).replace(/\s+/g, ' ');
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(value: unknown): boolean {
  return EMAIL_PATTERN.test(cleanEmail(value));
}

/** Convierte a número finito o devuelve el respaldo. Nunca devuelve NaN. */
export function toFiniteNumber(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/** Porcentaje 0-100 seguro: sin NaN ni división por cero. */
export function safePercent(part: unknown, total: unknown): number {
  const t = toFiniteNumber(total);
  if (t <= 0) return 0;
  const p = Math.min(Math.max(toFiniteNumber(part), 0), t);
  return Math.round((p / t) * 100);
}

/** Nota con un decimal, siempre válida ('0.0' si el dato es inválido). */
export function formatGrade(value: unknown): string {
  return toFiniteNumber(value).toFixed(1);
}
