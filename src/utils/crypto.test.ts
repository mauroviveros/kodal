import { describe, expect, it } from 'vitest';

import { hmacSha256Hex, randomCode, randomToken, sha256Hex } from './crypto';

describe('randomCode', () => {
  it('returns digits only, zero-padded to the requested length', () => {
    for (let i = 0; i < 500; i++) expect(randomCode(6)).toMatch(/^\d{6}$/);
    expect(randomCode(4)).toMatch(/^\d{4}$/);
  });

  it('does not repeat itself', () => {
    const codes = new Set(Array.from({ length: 1000 }, () => randomCode(6)));
    expect(codes.size).toBeGreaterThan(950);
  });
});

describe('randomToken', () => {
  it('is url-safe and long enough to be unguessable', () => {
    const token = randomToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(token.length).toBeGreaterThanOrEqual(43);
  });

  it('is different every time', () => {
    expect(randomToken()).not.toBe(randomToken());
  });
});

describe('sha256Hex', () => {
  it("matches the known vector for 'abc'", async () => {
    expect(await sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});

describe('hmacSha256Hex', () => {
  it('matches the known vector', async () => {
    expect(
      await hmacSha256Hex('key', 'The quick brown fox jumps over the lazy dog'),
    ).toBe('f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8');
  });

  it('changes with the secret', async () => {
    expect(await hmacSha256Hex('a', '1.2.3.4')).not.toBe(
      await hmacSha256Hex('b', '1.2.3.4'),
    );
  });
});
