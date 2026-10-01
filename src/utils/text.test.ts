import { describe, expect, it } from 'vitest';

import { capitalize, firstName, initials, petGrammar } from './text';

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
