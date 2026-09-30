import { ActionError, defineAction } from 'astro:actions';

import { ERROR_MESSAGES } from '@/constants/messages';
import {
  activationSchema,
  requestCodeSchema,
  verifyCodeSchema,
} from '@/schemas/activation';
import { activation, editAccess, hashIp } from '@/services';
import { DomainError, type DomainErrorCode } from '@/services/errors';
import { getSessionToken, setSessionCookie } from '@/utils/session-cookie';

/** Domain errors become action errors with the Spanish copy; anything else is a 500. */
async function run<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (error) {
    if (error instanceof DomainError) {
      throw new ActionError({
        code: httpCode(error.code),
        message: ERROR_MESSAGES[error.code],
      });
    }
    throw error;
  }
}

function httpCode(code: DomainErrorCode) {
  switch (code) {
    case 'rate_limited':
    case 'code_locked':
      return 'TOO_MANY_REQUESTS' as const;
    case 'invalid_session':
      return 'UNAUTHORIZED' as const;
    case 'mail_failed':
      return 'INTERNAL_SERVER_ERROR' as const;
    default:
      return 'BAD_REQUEST' as const;
  }
}

// Thin adapters: validate the input, call a service, translate the result.
export const server = {
  activation: {
    requestCode: defineAction({
      accept: 'form',
      input: requestCodeSchema,
      handler: ({ slug, email }, { clientAddress }) =>
        run(async () => {
          await editAccess.requestCode({
            slug,
            email,
            ipHash: clientAddress ? await hashIp(clientAddress) : undefined,
          });
          return { sent: true };
        }),
    }),

    verifyCode: defineAction({
      accept: 'form',
      input: verifyCodeSchema,
      handler: ({ slug, code }, { cookies }) =>
        run(async () => {
          const { sessionToken } = await editAccess.verifyCode({ slug, code });
          setSessionCookie(cookies, sessionToken);
          return { verified: true };
        }),
    }),

    activate: defineAction({
      accept: 'form',
      input: activationSchema,
      handler: (input, { cookies }) =>
        run(async () => {
          const sessionToken = getSessionToken(cookies);
          if (!sessionToken) throw new DomainError('invalid_session');
          const { slug } = await activation.activate(sessionToken, input);
          return { slug };
        }),
    }),
  },
};
