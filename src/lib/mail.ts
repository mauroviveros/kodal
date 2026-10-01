import { createTransport } from 'nodemailer';
import { Resend } from 'resend';

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/** What a template produces: everything but the recipient. */
export type MailContent = Omit<MailMessage, 'to'>;

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export interface MailConfig {
  transport: 'smtp' | 'resend';
  from: string;
  smtpHost: string;
  smtpPort: number;
  resendApiKey?: string;
}

/** Picks the delivery mechanism: Resend in production, plain SMTP (Mailpit) locally. */
export function createMailer(config: MailConfig): Mailer {
  const { from } = config;

  if (config.transport === 'resend') {
    if (!config.resendApiKey)
      throw new Error('MAIL_TRANSPORT=resend requires RESEND_API_KEY');
    const resend = new Resend(config.resendApiKey);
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

  const transport = createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: false,
    ignoreTLS: true,
  });
  return {
    async send({ to, subject, html, text }) {
      await transport.sendMail({ from, to, subject, html, text });
    },
  };
}
