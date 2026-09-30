import { describe, expect, it } from 'vitest';

import {
  activationSchema,
  requestCodeSchema,
  toContactPayload,
  toPetPayload,
  verifyCodeSchema,
} from './activation';

const valid = {
  name: 'Brownie',
  species: 'dog',
  fullName: 'Lucía Fernández',
  phone: '+54 9 11 5555-0142',
  showPhone: 'on',
};

describe('requestCodeSchema', () => {
  it('normalizes the email and the slug', () => {
    const result = requestCodeSchema.parse({
      slug: ' ABCDEFGH ',
      email: '  Lucia@Example.COM ',
    });
    expect(result).toEqual({ slug: 'abcdefgh', email: 'lucia@example.com' });
  });

  it('rejects an invalid email or slug', () => {
    expect(
      requestCodeSchema.safeParse({ slug: 'abcdefgh', email: 'nope' }).success,
    ).toBe(false);
    expect(
      requestCodeSchema.safeParse({ slug: '../etc', email: 'a@b.co' }).success,
    ).toBe(false);
  });
});

describe('verifyCodeSchema', () => {
  it('accepts exactly six digits', () => {
    expect(
      verifyCodeSchema.safeParse({ slug: 'abcdefgh', code: '123456' }).success,
    ).toBe(true);
    for (const code of ['12345', '1234567', '12345a', '']) {
      expect(
        verifyCodeSchema.safeParse({ slug: 'abcdefgh', code }).success,
      ).toBe(false);
    }
  });
});

describe('activationSchema', () => {
  it('accepts the minimum data and applies defaults', () => {
    const result = activationSchema.parse(valid);
    expect(result.gender).toBe('unknown');
    expect(result.relation).toBe('owner');
    expect(result.showPhone).toBe(true);
    expect(result.showEmail).toBe(false);
    expect(result.showZone).toBe(false);
  });

  it('turns empty optional fields into undefined', () => {
    const result = activationSchema.parse({
      ...valid,
      breed: '',
      birthDate: '',
      notes: '  ',
      zone: '',
    });
    expect(result.breed).toBeUndefined();
    expect(result.birthDate).toBeUndefined();
    expect(result.notes).toBeUndefined();
    expect(result.zone).toBeUndefined();
  });

  it('treats fields missing from the form data (null) as not provided', () => {
    const result = activationSchema.parse({
      ...valid,
      gender: null,
      relation: null,
      breed: null,
      birthDate: null,
      notes: null,
      zone: null,
      avatar: null,
    });
    expect(result.gender).toBe('unknown');
    expect(result.relation).toBe('owner');
    expect(result.breed).toBeUndefined();
    expect(result.avatar).toBeUndefined();
  });

  it("requires the pet's name, a species and the contact's name", () => {
    expect(activationSchema.safeParse({ ...valid, name: ' ' }).success).toBe(
      false,
    );
    expect(
      activationSchema.safeParse({ ...valid, species: 'fish' }).success,
    ).toBe(false);
    expect(activationSchema.safeParse({ ...valid, fullName: '' }).success).toBe(
      false,
    );
  });

  it('rejects a future birth date', () => {
    expect(
      activationSchema.safeParse({ ...valid, birthDate: '2999-01-01' }).success,
    ).toBe(false);
    expect(
      activationSchema.safeParse({ ...valid, birthDate: '2022-03-12' }).success,
    ).toBe(true);
  });

  it('needs a phone number when it is shown', () => {
    const result = activationSchema.safeParse({ ...valid, phone: '' });
    expect(result.success).toBe(false);
  });

  it('needs at least one visible channel', () => {
    const hidden = activationSchema.safeParse({
      name: 'Brownie',
      species: 'dog',
      fullName: 'Lucía',
    });
    expect(hidden.success).toBe(false);
    const emailOnly = activationSchema.safeParse({
      name: 'Brownie',
      species: 'dog',
      fullName: 'Lucía',
      showEmail: 'on',
    });
    expect(emailOnly.success).toBe(true);
  });
});

describe('payload builders', () => {
  it('builds snake_case payloads for the RPC, without the contact email', () => {
    const input = activationSchema.parse({
      ...valid,
      breed: 'Mestizo',
      birthDate: '2022-03-12',
      zone: 'Villa Crespo',
      showZone: 'on',
    });
    expect(toPetPayload(input, 'abcdefgh/x.webp')).toEqual({
      name: 'Brownie',
      species: 'dog',
      gender: 'unknown',
      breed: 'Mestizo',
      birth_date: '2022-03-12',
      notes: null,
      avatar_path: 'abcdefgh/x.webp',
    });
    const contact = toContactPayload(input);
    expect(contact).toMatchObject({
      full_name: 'Lucía Fernández',
      show_phone: true,
      show_email: false,
      show_zone: true,
      zone: 'Villa Crespo',
    });
    expect(contact).not.toHaveProperty('email');
  });
});
