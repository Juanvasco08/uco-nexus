/** Escapa una celda CSV y neutraliza fórmulas (=, +, -, @) para que Excel no las ejecute. */
export function csvCell(value: unknown): string {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: readonly (readonly unknown[])[]): string {
  return '﻿' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

/** Descarga un CSV (con BOM para que Excel respete las tildes). */
export function downloadCsv(filename: string, rows: readonly (readonly unknown[])[]): void {
  if (typeof document === 'undefined') return;
  const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
