import { getTableConfig } from 'drizzle-orm/sqlite-core';
import { describe, expect, test } from 'vitest';
import { medals } from './schema';

// Lee la definición de la tabla sin tocar D1: alcanza para los casos borde del esquema.
const columnNamed = (name: string) => {
  const column = getTableConfig(medals).columns.find((c) => c.name === name);
  if (!column) throw new Error(`no existe la columna ${name}`);
  return column;
};

describe('medals table', () => {
  test('uses the slug as primary key so two medals never share one', () => {
    expect(columnNamed('slug').primary).toBe(true);
  });

  test('requires a slug and a batch', () => {
    expect(columnNamed('slug').notNull).toBe(true);
    expect(columnNamed('batch').notNull).toBe(true);
  });

  test('keeps no owner column: ownership reaches the medal through its pet in R2', () => {
    const names = getTableConfig(medals).columns.map((c) => c.name);
    expect(names).not.toContain('owner_id');
  });

  test('records when each medal was created and last changed', () => {
    expect(columnNamed('created_at').notNull).toBe(true);
    expect(columnNamed('updated_at').notNull).toBe(true);
  });

  test('starts every medal as unclaimed', () => {
    expect(columnNamed('status').default).toBe('unclaimed');
  });

  test('accepts only the three known statuses', () => {
    expect(columnNamed('status').enumValues).toEqual(['unclaimed', 'active', 'disabled']);
  });
});
