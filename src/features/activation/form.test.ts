import { describe, expect, it } from 'vitest';

import type { EditContext } from './access';
import { readSubmittedValues, resolveStep } from './form';

const context = (overrides: Partial<EditContext> = {}): EditContext => ({
  slug: 'abcdefgh',
  status: 'manufactured',
  sessionExpiresAt: '2999-01-01T00:00:00Z',
  email: 'ana@example.com',
  ...overrides,
});

describe('resolveStep', () => {
  it('starts at the email step', () => {
    expect(
      resolveStep({ slug: 'abcdefgh', context: null, codeRequested: false }),
    ).toBe(1);
  });

  it('goes to the code step once a code was requested', () => {
    expect(
      resolveStep({ slug: 'abcdefgh', context: null, codeRequested: true }),
    ).toBe(2);
  });

  it('opens the profile step for a verified session of this medal', () => {
    expect(
      resolveStep({
        slug: 'abcdefgh',
        context: context(),
        codeRequested: false,
      }),
    ).toBe(3);
  });

  it('ignores a session of another medal or one that is no longer activatable', () => {
    expect(
      resolveStep({
        slug: 'abcdefgh',
        context: context({ slug: 'zzzzzzzz' }),
        codeRequested: false,
      }),
    ).toBe(1);
    expect(
      resolveStep({
        slug: 'abcdefgh',
        context: context({ status: 'active' }),
        codeRequested: true,
      }),
    ).toBe(2);
  });
});

describe('readSubmittedValues', () => {
  it('keeps text fields and drops files', async () => {
    const body = new FormData();
    body.set('name', 'Brownie');
    body.set('avatar', new File([new Uint8Array([1])], 'a.jpg'));
    const request = new Request('http://localhost/', { method: 'POST', body });

    expect(await readSubmittedValues(request)).toEqual({ name: 'Brownie' });
  });

  it('returns an empty object when the body is not a form', async () => {
    const request = new Request('http://localhost/', {
      method: 'POST',
      body: '{}',
      headers: { 'content-type': 'application/json' },
    });

    expect(await readSubmittedValues(request)).toEqual({});
  });
});
