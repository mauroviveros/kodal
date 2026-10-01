import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import type { ReactNode } from 'react';

import { SITE_NAME } from '@/constants/site';

// Email clients ignore stylesheets and CSS variables, so the palette is spelled out here
// (light theme of src/styles/global.css) and applied inline.
export const colors = {
  page: '#fffcf6',
  card: '#ffffff',
  ink: '#2e3340',
  navy: '#001a41',
  border: '#e8e2d6',
  subtle: '#f6f1e8',
  muted: '#5b5f6b',
};

interface Props {
  /** Line the inbox shows next to the subject, before the email is opened. */
  preview: string;
  /** Small print at the bottom of the card. */
  footer?: ReactNode;
  children: ReactNode;
}

/** Page, card and brand shared by every Kodal email. */
export function EmailLayout({ preview, footer, children }: Props) {
  return (
    <Html lang="es">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: 0,
          padding: '24px',
          backgroundColor: colors.page,
          fontFamily: 'Inter, Arial, sans-serif',
          color: colors.ink,
        }}
      >
        <Container
          style={{
            maxWidth: '480px',
            backgroundColor: colors.card,
            border: `1px solid ${colors.border}`,
            borderRadius: '16px',
          }}
        >
          <Section style={{ padding: '28px 32px 8px' }}>
            <Text
              style={{
                margin: 0,
                fontSize: '22px',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: colors.navy,
              }}
            >
              {SITE_NAME}
            </Text>
          </Section>

          <Section style={{ padding: '8px 32px 0' }}>{children}</Section>

          {footer && (
            <Section style={{ padding: '20px 32px 28px' }}>
              <Text
                style={{ margin: 0, fontSize: '13px', color: colors.muted }}
              >
                {footer}
              </Text>
            </Section>
          )}
        </Container>
      </Body>
    </Html>
  );
}
