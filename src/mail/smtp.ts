import { createTransport } from 'nodemailer';

import type { Mailer } from '@/services/ports';

interface SmtpConfig {
  from: string;
  host: string;
  port: number;
}

/** Plain SMTP without TLS. Meant for Mailpit in local development. */
export function createSmtpMailer({ from, host, port }: SmtpConfig): Mailer {
  const transport = createTransport({
    host,
    port,
    secure: false,
    ignoreTLS: true,
  });
  return {
    async send({ to, subject, html, text }) {
      await transport.sendMail({ from, to, subject, html, text });
    },
  };
}
