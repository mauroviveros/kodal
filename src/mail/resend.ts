import { Resend } from 'resend';

import type { Mailer } from '@/services/ports';

interface ResendConfig {
  from: string;
  apiKey: string;
}

export function createResendMailer({ from, apiKey }: ResendConfig): Mailer {
  const resend = new Resend(apiKey);
  return {
    async send({ to, subject, html, text }) {
      const { error } = await resend.emails.send({
        from,
        to,
        subject,
        html,
        text,
      });
      if (error) throw new Error(`Resend: ${error.message}`);
    },
  };
}
