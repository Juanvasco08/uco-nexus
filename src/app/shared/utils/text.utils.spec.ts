import {
  cleanEmail, cleanName, cleanPassword, formatGrade, isEmail, safePercent, toFiniteNumber,
} from './text.utils';

describe('text.utils', () => {
  it('quita invisibles y espacios de los extremos sin tocar mayúsculas', () => {
    expect(cleanPassword('​ Uco2026Ab \n')).toBe('Uco2026Ab');
    expect(cleanPassword('﻿AbC dEf ')).toBe('AbC dEf');
  });

  it('normaliza el correo', () => {
    expect(cleanEmail('  Estudiante@UCO.test​ ')).toBe('estudiante@uco.test');
    expect(isEmail('a@b.co')).toBe(true);
    expect(isEmail('   ')).toBe(false);
    expect(isEmail('sin-arroba')).toBe(false);
  });

  it('colapsa espacios del nombre', () => {
    expect(cleanName('  Ana   María  ')).toBe('Ana María');
  });

  it('tolera valores que no son texto', () => {
    expect(cleanPassword(null)).toBe('');
    expect(cleanEmail(undefined)).toBe('');
  });

  it('nunca devuelve NaN', () => {
    expect(toFiniteNumber('abc', 3)).toBe(3);
    expect(safePercent(5, 0)).toBe(0);
    expect(safePercent(NaN, 10)).toBe(0);
    expect(safePercent(15, 10)).toBe(100);
    expect(formatGrade(undefined)).toBe('0.0');
    expect(formatGrade(NaN)).toBe('0.0');
    expect(formatGrade(4.46)).toBe('4.5');
  });
});
