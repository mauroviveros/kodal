import { describe, expect, it, vi } from 'vitest';

import { createEditAccessService } from './access';
import { DomainError } from './errors';
import { fakeHash, fakeMailer, fakeRepo } from './test-doubles';

function setup(repoOverrides = {}, mailer = fakeMailer()) {
  const repo = fakeRepo(repoOverrides);
  const service = createEditAccessService({
    repo,
    mailer,
    codeEmail: async ({ code, expiresInMinutes }) => ({
      subject: `code ${code}`,
      html: `<b>${code}</b>`,
      text: `${code} (${expiresInMinutes} min)`,
    }),
    hash: fakeHash,
    generateCode: () => '123456',
    generateToken: () => 'raw-session-token',
  });
  return { repo, service, mailer };
}

describe('requestCode', () => {
  it('stores only the hash of the code and mails the code to the address the database returns', async () => {
    const issueToken = vi.fn(async () => ({
      ok: true as const,
      email: 'ana@example.com',
    }));
    const { service, mailer } = setup({ issueToken });

    await service.requestCode({
      slug: 'abcdefgh',
      email: 'typed@example.com',
      ipHash: 'ip',
    });

    expect(issueToken).toHaveBeenCalledWith({
      slug: 'abcdefgh',
      kind: 'code',
      tokenHash: 'h(abcdefgh:123456)',
      email: 'typed@example.com',
      ipHash: 'ip',
    });
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]).toMatchObject({
      to: 'ana@example.com',
      subject: 'code 123456',
    });
  });

  it.each(['unavailable', 'invalid_email', 'rate_limited'] as const)(
    'propagates %s and sends nothing',
    async (reason) => {
      const { service, mailer } = setup({
        issueToken: async () => ({ ok: false as const, reason }),
      });
      await expect(
        service.requestCode({ slug: 'abcdefgh', email: 'a@b.co' }),
      ).rejects.toMatchObject({ code: reason });
      expect(mailer.sent).toHaveLength(0);
    },
  );

  it('reports mail_failed when delivery breaks', async () => {
    const { service } = setup({}, fakeMailer(true));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(
      service.requestCode({ slug: 'abcdefgh', email: 'a@b.co' }),
    ).rejects.toMatchObject({ code: 'mail_failed' });
  });
});

describe('verifyCode', () => {
  it('returns the raw session token but sends only hashes to the database', async () => {
    const verifyCode = vi.fn(async () => ({
      ok: true as const,
      slug: 'abcdefgh',
    }));
    const { service } = setup({ verifyCode });

    const result = await service.verifyCode({
      slug: 'abcdefgh',
      code: '123456',
    });

    expect(result).toEqual({
      sessionToken: 'raw-session-token',
      slug: 'abcdefgh',
    });
    expect(verifyCode).toHaveBeenCalledWith({
      slug: 'abcdefgh',
      codeHash: 'h(abcdefgh:123456)',
      sessionHash: 'h(raw-session-token)',
    });
  });

  it('maps failures to domain errors', async () => {
    const invalid = setup({
      verifyCode: async () => ({
        ok: false as const,
        reason: 'invalid' as const,
      }),
    });
    await expect(
      invalid.service.verifyCode({ slug: 'abcdefgh', code: '000000' }),
    ).rejects.toBeInstanceOf(DomainError);
    await expect(
      invalid.service.verifyCode({ slug: 'abcdefgh', code: '000000' }),
    ).rejects.toMatchObject({ code: 'invalid_code' });

    const locked = setup({
      verifyCode: async () => ({
        ok: false as const,
        reason: 'locked' as const,
      }),
    });
    await expect(
      locked.service.verifyCode({ slug: 'abcdefgh', code: '000000' }),
    ).rejects.toMatchObject({ code: 'code_locked' });
  });
});

describe('getContext', () => {
  it('looks the session up by hash', async () => {
    const getEditContext = vi.fn(async () => null);
    const { service } = setup({ getEditContext });
    await service.getContext('raw-session-token');
    expect(getEditContext).toHaveBeenCalledWith('h(raw-session-token)');
  });
});
