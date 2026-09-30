// Ports: what the services need from the outside world. Small on purpose, so each
// service depends only on the methods it uses and tests can fake them in a few lines.
import type { PublicMedal } from '@/schemas/medal';

export interface MedalReader {
  getPublicMedal(ref: string): Promise<PublicMedal>;
}

export interface ScanRecorder {
  recordScan(input: {
    slug: string;
    ipHash?: string;
    userAgent?: string;
  }): Promise<void>;
}

export type TokenKind = 'link' | 'code';

export type IssueTokenResult =
  | { ok: true; email: string }
  | { ok: false; reason: 'unavailable' | 'invalid_email' | 'rate_limited' };

export type VerifyCodeResult =
  { ok: true; slug: string } | { ok: false; reason: 'invalid' | 'locked' };

export interface EditContext {
  slug: string;
  status: 'created' | 'manufactured' | 'active' | 'lost' | 'disabled';
  sessionExpiresAt: string;
  email: string;
}

export interface EditAccessRepository {
  issueToken(input: {
    slug: string;
    kind: TokenKind;
    tokenHash: string;
    email?: string;
    ipHash?: string;
  }): Promise<IssueTokenResult>;
  verifyCode(input: {
    slug: string;
    codeHash: string;
    sessionHash: string;
  }): Promise<VerifyCodeResult>;
  getEditContext(sessionHash: string): Promise<EditContext | null>;
  activateMedal(input: {
    sessionHash: string;
    pet: Record<string, unknown>;
    contact: Record<string, unknown>;
  }): Promise<{ slug: string; petId: string }>;
}

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export interface AvatarStorage {
  /** Stores a processed avatar and returns its path inside the bucket. */
  upload(slug: string, bytes: Uint8Array): Promise<string>;
  remove(path: string): Promise<void>;
}
