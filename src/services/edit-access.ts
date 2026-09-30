import { DomainError } from './errors';
import type { EditAccessRepository, EditContext, Mailer } from './ports';

export interface CodeEmail {
  subject: string;
  html: string;
  text: string;
}

interface Deps {
  repo: Pick<
    EditAccessRepository,
    'issueToken' | 'verifyCode' | 'getEditContext'
  >;
  mailer: Mailer;
  /** Builds the email that carries a one-time code. */
  codeEmail: (params: { code: string; expiresInMinutes: number }) => CodeEmail;
  hash: (value: string) => Promise<string>;
  generateCode: () => string;
  generateToken: () => string;
}

/** Codes live 10 minutes (see public.issue_edit_token). */
const CODE_TTL_MINUTES = 10;

/**
 * Proves control of an email: sends a one-time code and, once verified, opens a short
 * session. The database only ever sees hashes of codes and session tokens.
 */
export function createEditAccessService({
  repo,
  mailer,
  codeEmail,
  hash,
  generateCode,
  generateToken,
}: Deps) {
  const codeHash = (slug: string, code: string) => hash(`${slug}:${code}`);

  return {
    /** Sends a code to `email` (activation) or to the primary contact (edit). */
    async requestCode(input: {
      slug: string;
      email?: string;
      ipHash?: string;
    }): Promise<void> {
      const code = generateCode();
      const result = await repo.issueToken({
        slug: input.slug,
        kind: 'code',
        tokenHash: await codeHash(input.slug, code),
        email: input.email,
        ipHash: input.ipHash,
      });
      if (!result.ok) throw new DomainError(result.reason);

      try {
        await mailer.send({
          to: result.email,
          ...codeEmail({ code, expiresInMinutes: CODE_TTL_MINUTES }),
        });
      } catch (error) {
        console.error('Could not send the code email:', error);
        throw new DomainError('mail_failed');
      }
    },

    /** Checks the code and returns the raw session token to store in a cookie. */
    async verifyCode(input: {
      slug: string;
      code: string;
    }): Promise<{ sessionToken: string; slug: string }> {
      const sessionToken = generateToken();
      const result = await repo.verifyCode({
        slug: input.slug,
        codeHash: await codeHash(input.slug, input.code),
        sessionHash: await hash(sessionToken),
      });
      if (!result.ok)
        throw new DomainError(
          result.reason === 'locked' ? 'code_locked' : 'invalid_code',
        );
      return { sessionToken, slug: result.slug };
    },

    async getContext(sessionToken: string): Promise<EditContext | null> {
      return repo.getEditContext(await hash(sessionToken));
    },
  };
}

export type EditAccessService = ReturnType<typeof createEditAccessService>;
