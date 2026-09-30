// Owner side of a medal: prove control of an email, then activate. This is the only
// module of the feature that reads the environment and picks implementations.
import {
  MAIL_FROM,
  MAIL_TRANSPORT,
  RESEND_API_KEY,
  SMTP_HOST,
  SMTP_PORT,
} from 'astro:env/server';

import { randomCode, randomToken, sha256Hex } from '@/lib/crypto';
import { processAvatar } from '@/lib/image';
import { createMailer } from '@/lib/mail';
import { supabaseAdmin } from '@/lib/supabase';

import { createEditAccessRepository, createEditAccessService } from './access';
import { createActivationService, createAvatarStorage } from './activate';
import { activationCodeEmail } from './email';

export { DomainError, type DomainErrorCode } from './errors';
export { readSubmittedValues, resolveStep } from './form';
export { ERROR_MESSAGES } from './messages';
export {
  activationSchema,
  requestCodeSchema,
  verifyCodeSchema,
} from './schema';
export { getSessionToken, setSessionCookie } from './session-cookie';

const repo = createEditAccessRepository(supabaseAdmin);

export const editAccess = createEditAccessService({
  repo,
  mailer: createMailer({
    transport: MAIL_TRANSPORT,
    from: MAIL_FROM,
    smtpHost: SMTP_HOST,
    smtpPort: SMTP_PORT,
    resendApiKey: RESEND_API_KEY,
  }),
  codeEmail: activationCodeEmail,
  hash: sha256Hex,
  generateCode: () => randomCode(6),
  generateToken: randomToken,
});

export const activation = createActivationService({
  repo,
  storage: createAvatarStorage(supabaseAdmin),
  hash: sha256Hex,
  processAvatar,
});
