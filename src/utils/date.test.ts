import { describe, expect, it } from 'vitest';

import { formatAge } from './date';

describe('formatAge', () => {
  const now = new Date('2026-09-29T12:00:00');

  it('uses years, singular and plural', () => {
    expect(formatAge('2025-09-29', now)).toBe('1 año');
    expect(formatAge('2022-03-12', now)).toBe('4 años');
  });

  it('uses months under a year', () => {
    expect(formatAge('2026-08-29', now)).toBe('1 mes');
    expect(formatAge('2026-01-10', now)).toBe('8 meses');
  });

  it('does not round a birthday that has not happened yet', () => {
    expect(formatAge('2025-10-15', now)).toBe('11 meses');
  });

  it('handles newborns, missing and invalid dates', () => {
    expect(formatAge('2026-09-20', now)).toBe('Menos de 1 mes');
    expect(formatAge(null, now)).toBeNull();
    expect(formatAge('nope', now)).toBeNull();
    expect(formatAge('2030-01-01', now)).toBeNull();
  });
});
