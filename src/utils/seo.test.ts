import { describe, expect, it } from 'vitest';

import type { PublicMedal } from '@/schemas/medal';

import { medalMeta } from './seo';

const pet = (name: string, gender: 'male' | 'female' | 'unknown') => ({
  name,
  gender,
  species: 'dog' as const,
  deceased: false,
});

describe('medalMeta', () => {
  it('describes an active pet', () => {
    const medal = {
      state: 'active',
      slug: 'abcdefgh',
      pet: pet('Brownie', 'male'),
      contact: null,
    } as PublicMedal;
    expect(medalMeta(medal)).toEqual({
      title: 'Brownie · Kodal',
      description:
        'Perfil de Brownie. Si lo encontraste, contactá a su familia desde acá.',
    });
  });

  it('agrees with the gender when the pet is lost', () => {
    const medal = {
      state: 'lost',
      slug: 'abcdefgh',
      pet: pet('Mora', 'female'),
      contact: null,
    } as PublicMedal;
    const meta = medalMeta(medal);
    expect(meta.title).toBe('Mora está perdida · Kodal');
    expect(meta.description).toContain('Si la encontraste');
  });

  it('falls back to the default title without a pet', () => {
    expect(medalMeta({ state: 'unclaimed', slug: 'abcdefgh' })).toEqual({
      title: 'Kodal · Siempre vuelven a casa',
    });
  });
});
