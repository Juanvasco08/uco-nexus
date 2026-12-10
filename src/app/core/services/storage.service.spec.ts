import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(StorageService);
  });

  it('devuelve el respaldo si no hay datos', () => {
    expect(service.read('x', 7)).toBe(7);
  });

  it('guarda y lee un objeto', () => {
    service.write('x', { name: 'UCO' });
    expect(service.read('x', null)).toEqual({ name: 'UCO' });
  });

  it('soporta datos dañados', () => {
    localStorage.setItem('x', '{roto');
    expect(service.read('x', 'respaldo')).toBe('respaldo');
  });

  it('elimina un dato', () => {
    service.write('x', 1);
    service.remove('x');
    expect(service.read('x', 0)).toBe(0);
  });

  it('trata "null" y texto vacío como ausencia de dato', () => {
    localStorage.setItem('x', 'null');
    expect(service.read('x', 'respaldo')).toBe('respaldo');
    localStorage.setItem('x', '   ');
    expect(service.read('x', 'respaldo')).toBe('respaldo');
  });

  it('descarta datos que no pasan la validación', () => {
    localStorage.setItem('x', '{"a":1}');
    expect(service.read<number[]>('x', [], Array.isArray)).toEqual([]);
  });
});
