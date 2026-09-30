import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import type { Database } from '@/lib/database.types';
import type { Mailer } from '@/lib/mail';

import { DomainError } from './errors';

export type TokenKind = 'link' | 'code';

export type IssueTokenResult =
  | { ok: true; email: string }
  | { ok: false; reason: 'unavailable' | 'invalid_email' | 'rate_limited' };

export type VerifyCodeResult =
  { ok: true; slug: string } | { ok: false; reason: 'invalid' | 'locked' };

export interface EditContext {
  slug: string;
  status: 'created' | 'manufactured' | 'active' | 'lost' | 'disabled';
  sessionExpiresAt: string;
  email: string;
}

/** What the use cases need from the database: one method per SECURITY DEFINER RPC. */
export interface EditAccessRepository {
  issueToken(input: {
    slug: string;
    kind: TokenKind;
    tokenHash: string;
    email?: string;
    ipHash?: string;
  }): Promise<IssueTokenResult>;
  verifyCode(input: {
    slug: string;
    codeHash: string;
    sessionHash: string;
  }): Promise<VerifyCodeResult>;
  getEditContext(sessionHash: string): Promise<EditContext | null>;
  activateMedal(input: {
    sessionHash: string;
    pet: Record<string, unknown>;
    contact: Record<string, unknown>;
  }): Promise<{ slug: string; petId: string }>;
}

const issueTokenResult = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), email: z.string() }),
  z.object({
    ok: z.literal(false),
    reason: z.enum(['unavailable', 'invalid_email', 'rate_limited']),
  }),
]);

const verifyCodeResult = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), slug: z.string() }),
  z.object({ ok: z.literal(false), reason: z.enum(['invalid', 'locked']) }),
]);

const editContext = z
  .object({
    slug: z.string(),
    status: z.enum(['created', 'manufactured', 'active', 'lost', 'disabled']),
    session_expires_at: z.string(),
    email: z.string(),
  })
  .nullable();

const activationResult = z.object({ slug: z.string(), pet_id: z.string() });

/** Owner access through the SECURITY DEFINER RPCs. Needs a service role client. */
export function createEditAccessRepository(
  client: SupabaseClient<Database>,
): EditAccessRepository {
  return {
    async issueToken({ slug, kind, tokenHash, email, ipHash }) {
      const { data, error } = await client.rpc('issue_edit_token', {
        p_slug: slug,
        p_kind: kind,
        p_token_hash: tokenHash,
        p_email: email,
        p_ip_hash: ipHash,
      });
      if (error) throw new Error(`issue_edit_token failed: ${error.message}`);
      return issueTokenResult.parse(data);
    },

    async verifyCode({ slug, codeHash, sessionHash }) {
      const { data, error } = await client.rpc('verify_edit_code', {
        p_slug: slug,
        p_code_hash: codeHash,
        p_session_hash: sessionHash,
      });
      if (error) throw new Error(`verify_edit_code failed: ${error.message}`);
      return verifyCodeResult.parse(data);
    },

    async getEditContext(sessionHash): Promise<EditContext | null> {
      const { data, error } = await client.rpc('get_edit_context', {
        p_session_hash: sessionHash,
      });
      if (error) throw new Error(`get_edit_context failed: ${error.message}`);
      const context = editContext.parse(data);
      if (!context) return null;
      return {
        slug: context.slug,
        status: context.status,
        sessionExpiresAt: context.session_expires_at,
        email: context.email,
      };
    },

    async activateMedal({ sessionHash, pet, contact }) {
      const { data, error } = await client.rpc('activate_medal', {
        p_session_hash: sessionHash,
        p_pet: pet as never,
        p_contact: contact as never,
      });
      if (error) {
        if (error.message === 'invalid_session')
          throw new DomainError('invalid_session');
        if (error.message === 'medal_not_activatable')
          throw new DomainError('not_activatable');
        throw new Error(`activate_medal failed: ${error.message}`);
      }
      const result = activationResult.parse(data);
      return { slug: result.slug, petId: result.pet_id };
    },
  };
}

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
