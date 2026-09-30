import type { Mailer } from '@/services/ports';

import { createResendMailer } from './resend';
import { createSmtpMailer } from './smtp';

export interface MailConfig {
  transport: 'smtp' | 'resend';
  from: string;
  smtpHost: string;
  smtpPort: number;
  resendApiKey?: string;
}

/** Picks the delivery mechanism. The services only ever see the Mailer interface. */
export function createMailer(config: MailConfig): Mailer {
  if (config.transport === 'resend') {
    if (!config.resendApiKey)
      throw new Error('MAIL_TRANSPORT=resend requires RESEND_API_KEY');
    return createResendMailer({
      from: config.from,
      apiKey: config.resendApiKey,
    });
  }
  return createSmtpMailer({
    from: config.from,
    host: config.smtpHost,
    port: config.smtpPort,
  });
}
