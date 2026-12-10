import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageService {
  /**
   * Lee y parsea un valor. Devuelve `fallback` si no existe, está dañado,
   * es `null` o no supera la validación opcional `guard`.
   */
  read<T>(key: string, fallback: T, guard?: (value: unknown) => value is T): T {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw.trim() === '') return fallback;

      const parsed: unknown = JSON.parse(raw);
      if (parsed === null || parsed === undefined) return fallback;
      if (guard && !guard(parsed)) return fallback;

      return parsed as T;
    } catch {
      return fallback;
    }
  }

  write<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      console.warn(`No se pudo guardar ${key}`);
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      console.warn(`No se pudo eliminar ${key}`);
    }
  }
}
