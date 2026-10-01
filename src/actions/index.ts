import { ActionError, defineAction } from 'astro:actions';

import {
  activation,
  DomainError,
  type DomainErrorCode,
  editAccess,
  ERROR_MESSAGES,
  getSessionToken,
  profileSchema,
  requestCodeSchema,
  setSessionCookie,
  verifyCodeSchema,
} from '@/features/activation';
import { hashIp } from '@/lib/ip-hash';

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
    case 'photo_too_large':
      return 'CONTENT_TOO_LARGE' as const;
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
      input: profileSchema,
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
