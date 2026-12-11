import { describe, expect, test, vi } from 'vitest';
import type { MedalDatabase } from './public-medal';
import { publicStateOf, readPublicMedal } from './public-medal';

// Imita la cadena select → from → where → limit de Drizzle y anota qué se pidió.
function fakeDatabase(rows: Array<{ status: string }> = []) {
  const select = vi.fn((_fields: Record<string, unknown>) => ({
    from: () => ({
      where: () => ({ limit: async () => rows }),
    }),
  }));
  return { database: { select } as unknown as MedalDatabase, select };
}

describe('publicStateOf', () => {
  test('maps a missing medal to not-found', () => {
    expect(publicStateOf(undefined)).toBe('not-found');
  });

  test('maps each stored status to its public state', () => {
    expect(publicStateOf('unclaimed')).toBe('unclaimed');
    expect(publicStateOf('active')).toBe('active');
    expect(publicStateOf('disabled')).toBe('disabled');
  });
});

describe('readPublicMedal', () => {
  test('answers not-found for a malformed slug without asking the database', async () => {
    const { database, select } = fakeDatabase();
    await expect(readPublicMedal('../etc/passwd', database)).resolves.toBe('not-found');
    expect(select).not.toHaveBeenCalled();
  });

  test('answers not-found for a slug of the right shape that does not exist', async () => {
    const { database } = fakeDatabase([]);
    await expect(readPublicMedal('abcdefghjkmnp', database)).resolves.toBe('not-found');
  });

  test('returns the state of an existing medal', async () => {
    const { database } = fakeDatabase([{ status: 'disabled' }]);
    await expect(readPublicMedal('abcdefghjkmnp', database)).resolves.toBe('disabled');
  });

  test('selects only the status column, never the rest of the medal', async () => {
    const { database, select } = fakeDatabase([{ status: 'active' }]);
    await readPublicMedal('abcdefghjkmnp', database);
    expect(Object.keys(select.mock.calls[0][0])).toEqual(['status']);
  });

  test('lets a database failure reach the caller instead of hiding it as not-found', async () => {
    const database = {
      select: () => ({
        from: () => ({
          where: () => ({ limit: async () => Promise.reject(new Error('D1 unavailable')) }),
        }),
      }),
    } as unknown as MedalDatabase;
    await expect(readPublicMedal('abcdefghjkmnp', database)).rejects.toThrow('D1 unavailable');
  });
});
