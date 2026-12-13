import { describe, expect, test } from 'vitest';
import { generateSlug, isWellFormedSlug, SLUG_ALPHABET, SLUG_LENGTH } from './slug';

// Entrega los bytes en el orden dado, para probar el muestreo sin depender del azar.
const sourceOf = (values: number[]) => {
  const queue = [...values];
  return (count: number) => Uint8Array.from({ length: count }, () => queue.shift() ?? 0);
};

describe('generateSlug', () => {
  test('returns 13 characters, all from the alphabet', () => {
    const slug = generateSlug();
    expect(slug).toHaveLength(SLUG_LENGTH);
    for (const char of slug) {
      expect(SLUG_ALPHABET).toContain(char);
    }
  });

  test('uses an alphabet of 31 characters without ambiguous letters or digits', () => {
    expect(SLUG_ALPHABET).toHaveLength(31);
    for (const ambiguous of ['i', 'l', 'o', '0', '1']) {
      expect(SLUG_ALPHABET).not.toContain(ambiguous);
    }
  });

  test('carries at least 64 bits of entropy', () => {
    expect(SLUG_LENGTH * Math.log2(SLUG_ALPHABET.length)).toBeGreaterThanOrEqual(64);
  });

  test('discards bytes that would bias the alphabet', () => {
    // 248 es el primer byte que no entra en 8 vueltas exactas de 31.
    const slug = generateSlug(sourceOf([248, 255, ...Array(SLUG_LENGTH).fill(0)]));
    expect(slug).toBe('a'.repeat(SLUG_LENGTH));
  });

  test('keeps the largest unbiased byte', () => {
    // 247 % 31 = 30, el último carácter del alfabeto.
    const slug = generateSlug(sourceOf([247, ...Array(SLUG_LENGTH - 1).fill(0)]));
    expect(slug[0]).toBe(SLUG_ALPHABET[30]);
  });

  test('gives different slugs on consecutive calls', () => {
    const slugs = new Set(Array.from({ length: 1000 }, () => generateSlug()));
    expect(slugs.size).toBe(1000);
  });
});

describe('isWellFormedSlug', () => {
  test('recognizes a slug of the right length and alphabet', () => {
    expect(isWellFormedSlug('abcdefghjkmnp')).toBe(true);
  });

  test('rejects text with the wrong length, characters outside the alphabet, or traversal', () => {
    expect(isWellFormedSlug('abcdefghjkmn')).toBe(false);
    expect(isWellFormedSlug('abcdefghjkmnpq')).toBe(false);
    expect(isWellFormedSlug('abcdefghjkmli')).toBe(false);
    expect(isWellFormedSlug('../../etc/pass')).toBe(false);
  });
});
