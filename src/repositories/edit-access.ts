import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { DomainError } from '@/services/errors';
import type { EditAccessRepository, EditContext } from '@/services/ports';
import type { Database } from '@/types/database';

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
