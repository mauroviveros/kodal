import { Heading, render, Text } from '@react-email/components';

import { SITE_NAME } from '@/constants/site';
import type { MailContent } from '@/lib/mail';

import { colors, EmailLayout } from './_components/EmailLayout';

/** What the code unlocks: activating a new medal or editing an active one. */
export type CodePurpose = 'activate' | 'edit';

const COPY: Record<CodePurpose, { intro: string; footer: string }> = {
  activate: {
    intro: 'Ingresalo en la pantalla para activar tu medalla.',
    footer:
      'Si no pediste este código, ignorá este correo: nadie puede activar la medalla sin él.',
  },
  edit: {
    intro: 'Ingresalo en la pantalla para editar el perfil de tu mascota.',
    footer:
      'Si no pediste este código, ignorá este correo: nadie puede editar el perfil sin él.',
  },
};

interface Props {
  code: string;
  expiresInMinutes: number;
  purpose: CodePurpose;
}

const subject = (code: string) => `${code} es tu código de ${SITE_NAME}`;

/** Email with a one-time code. React escapes every value, so nothing can be injected. */
export default function CodeEmail({ code, expiresInMinutes, purpose }: Props) {
  const copy = COPY[purpose];
  return (
    <EmailLayout preview={subject(code)} footer={copy.footer}>
      <Heading
        as="h1"
        style={{ margin: '0 0 8px', fontSize: '22px', color: colors.navy }}
      >
        Tu código de verificación
      </Heading>
      <Text style={{ margin: '0 0 20px', fontSize: '15px', lineHeight: 1.5 }}>
        {copy.intro}
      </Text>
      <Text
        style={{
          display: 'inline-block',
          margin: 0,
          padding: '14px 22px',
          borderRadius: '12px',
          backgroundColor: colors.subtle,
          fontSize: '32px',
          fontWeight: 800,
          letterSpacing: '0.3em',
          color: colors.navy,
        }}
      >
        {code}
      </Text>
      <Text
        style={{ margin: '20px 0 0', fontSize: '14px', color: colors.muted }}
      >
        {`Vence en ${expiresInMinutes} minutos y se usa una sola vez.`}
      </Text>
    </EmailLayout>
  );
}

/** Sample data for the email preview server. */
CodeEmail.PreviewProps = {
  code: '481302',
  expiresInMinutes: 10,
  purpose: 'activate',
} satisfies Props;

/** Subject, HTML and plain text, all from the same component. */
export async function renderCodeEmail(props: Props): Promise<MailContent> {
  const email = <CodeEmail {...props} />;
  return {
    subject: subject(props.code),
    html: await render(email),
    text: await render(email, { plainText: true }),
  };
}
