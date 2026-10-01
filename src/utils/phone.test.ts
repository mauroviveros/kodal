import { describe, expect, it } from 'vitest';

import {
  formatPhone,
  normalizePhone,
  toTelHref,
  toWhatsAppHref,
} from './phone';

describe('normalizePhone', () => {
  it('reads an Argentine number without the 15 as a mobile', () => {
    expect(normalizePhone('11 1234-5678')).toBe('+5491112345678');
    expect(normalizePhone('+54 11 1234-5678')).toBe('+5491112345678');
  });

  it('understands the 15 and the 9 of mobiles', () => {
    expect(normalizePhone('011 15 1234-5678')).toBe('+5491112345678');
    expect(normalizePhone('351 15 555-1234')).toBe('+5493515551234');
    expect(normalizePhone('+54 9 11 1234-5678')).toBe('+5491112345678');
    expect(normalizePhone('5491112345678')).toBe('+5491112345678');
  });

  it('keeps numbers from other countries as they are', () => {
    expect(normalizePhone('+1 415 555 2671')).toBe('+14155552671');
  });

  it('rejects numbers that are incomplete or not numbers', () => {
    expect(normalizePhone('15 1234-5678')).toBeNull();
    expect(normalizePhone('11 1234 567')).toBeNull();
    expect(normalizePhone('12')).toBeNull();
    expect(normalizePhone('abc')).toBeNull();
    expect(normalizePhone('')).toBeNull();
  });
});

describe('formatPhone', () => {
  it('formats a stored number for display', () => {
    expect(formatPhone('+5491112345678')).toBe('+54 9 11 1234 5678');
  });

  it('shows text that does not parse as it is', () => {
    expect(formatPhone('llamar al portero')).toBe('llamar al portero');
  });
});

describe('links', () => {
  it('keeps only + and digits in tel links', () => {
    expect(toTelHref('+54 9 11 5555-0142')).toBe('tel:+5491155550142');
  });

  it('normalizes numbers saved without country code or 9', () => {
    expect(toTelHref('11 1234-5678')).toBe('tel:+5491112345678');
    expect(toWhatsAppHref('11 1234-5678', 'Hola')).toBe(
      'https://wa.me/5491112345678?text=Hola',
    );
  });

  it('builds a wa.me link with digits and an encoded message', () => {
    expect(toWhatsAppHref('+54 9 11 5555-0142', 'Hola, ¿qué tal?')).toBe(
      'https://wa.me/5491155550142?text=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F',
    );
  });
});
