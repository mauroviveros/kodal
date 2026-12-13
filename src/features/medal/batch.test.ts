import { describe, expect, test } from 'vitest';
import { generateSlug, SLUG_LENGTH } from '../../utils/slug';
import {
  buildBatchSql,
  generateUniqueSlugs,
  MAX_BATCH_SIZE,
  medalQrSvg,
  medalUrl,
  parseBatchInput,
  QR_OPTIONS,
} from './batch';

describe('parseBatchInput', () => {
  test('accepts an uppercase batch code and a count within the limit', () => {
    expect(parseBatchInput('L-2026-01', '12')).toEqual({ batch: 'L-2026-01', count: 12 });
  });

  test('rejects a batch code with lowercase letters', () => {
    expect(() => parseBatchInput('lote1', '5')).toThrow(/código de lote/);
  });

  test('rejects a batch code with characters that could break the SQL', () => {
    expect(() => parseBatchInput("LOTE1'; DROP", '5')).toThrow(/código de lote/);
  });

  test('rejects a batch code shorter than 3 characters', () => {
    expect(() => parseBatchInput('L1', '5')).toThrow(/código de lote/);
  });

  test('rejects a count that is not a whole number', () => {
    expect(() => parseBatchInput('LOTE1', '2.5')).toThrow(/cantidad/);
    expect(() => parseBatchInput('LOTE1', 'abc')).toThrow(/cantidad/);
  });

  test('rejects a count of zero or above the batch limit', () => {
    expect(() => parseBatchInput('LOTE1', '0')).toThrow(/cantidad/);
    expect(() => parseBatchInput('LOTE1', String(MAX_BATCH_SIZE + 1))).toThrow(/cantidad/);
  });
});

describe('generateUniqueSlugs', () => {
  test('returns the requested number of distinct slugs', () => {
    const slugs = generateUniqueSlugs(50);
    expect(new Set(slugs).size).toBe(50);
    expect(slugs.every((slug) => slug.length === SLUG_LENGTH)).toBe(true);
  });

  test('retries a slug that repeats inside the batch', () => {
    const queue = ['same', 'same', 'other'];
    const slugs = generateUniqueSlugs(2, () => queue.shift() ?? 'fallback');
    expect(slugs).toEqual(['same', 'other']);
  });

  test('fails loudly when the generator never produces a new slug', () => {
    expect(() => generateUniqueSlugs(3, () => 'stuck')).toThrow(/No se pudieron generar/);
  });

  test('uses the real generator by default', () => {
    expect(generateUniqueSlugs(1)[0]).toMatch(/^[a-hj-km-np-z2-9]{13}$/);
    expect(generateSlug()).toHaveLength(SLUG_LENGTH);
  });
});

describe('buildBatchSql', () => {
  test('writes one multi-row insert with every medal unclaimed in the batch', () => {
    expect(buildBatchSql('LOTE1', ['aaaaaaaaaaaaa', 'bbbbbbbbbbbbb'])).toBe(
      "INSERT INTO medals (slug, status, batch) VALUES ('aaaaaaaaaaaaa', 'unclaimed', 'LOTE1'), ('bbbbbbbbbbbbb', 'unclaimed', 'LOTE1');",
    );
  });

  test('refuses a slug that is not in the slug format, so no SQL is injected', () => {
    expect(() => buildBatchSql('LOTE1', ["a'b"])).toThrow(/slug inválido/);
  });
});

describe('medalUrl and QR_OPTIONS', () => {
  test('points to the production domain even when the batch is generated locally', () => {
    expect(medalUrl('abcdefghjkmnp')).toBe('https://kodal.pet/m/abcdefghjkmnp');
  });

  test('encodes the QR with error correction level H', () => {
    expect(QR_OPTIONS.ecc).toBe('H');
  });

  test('draws the QR of a medal as an SVG', () => {
    const svg = medalQrSvg('abcdefghjkmnp');
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('</svg>');
  });
});
