import { describe, expect, it } from 'vitest';

import {
  capitalize,
  firstName,
  formatAge,
  initials,
  petGrammar,
  toTelHref,
  toWhatsAppHref,
} from './format';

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

describe('links', () => {
  it('keeps only + and digits in tel links', () => {
    expect(toTelHref('+54 9 11 5555-0142')).toBe('tel:+5491155550142');
  });

  it('builds a wa.me link with digits and an encoded message', () => {
    expect(toWhatsAppHref('+54 9 11 5555-0142', 'Hola, ¿qué tal?')).toBe(
      'https://wa.me/5491155550142?text=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F',
    );
  });
});

describe('text helpers', () => {
  it('takes the first word of a full name', () => {
    expect(firstName('Lucía Fernández')).toBe('Lucía');
    expect(firstName('  Ana  ')).toBe('Ana');
    expect(firstName('')).toBe('');
  });

  it('builds initials from the first two words', () => {
    expect(initials('Lucía Fernández')).toBe('LF');
    expect(initials('  ana   maría   gómez ')).toBe('AM');
  });

  it('capitalizes', () => {
    expect(capitalize('perdida')).toBe('Perdida');
  });
});

describe('petGrammar', () => {
  it("agrees with the pet's gender", () => {
    expect(petGrammar('male')).toEqual({
      lost: 'perdido',
      active: 'activo',
      lo: 'lo',
    });
    expect(petGrammar('female')).toEqual({
      lost: 'perdida',
      active: 'activa',
      lo: 'la',
    });
    expect(petGrammar('unknown').lost).toBe('perdido/a');
  });
});
