// Fakes shared by the service tests. Deterministic and in memory.
import type { Mailer, MailMessage } from '@/lib/mail';

import type { EditAccessRepository } from './access';
import type { AvatarStorage } from './activate';

export const fakeHash = async (value: string) => `h(${value})`;

export function fakeMailer(fail = false): Mailer & { sent: MailMessage[] } {
  const sent: MailMessage[] = [];
  return {
    sent,
    async send(message) {
      if (fail) throw new Error('smtp down');
      sent.push(message);
    },
  };
}

export function fakeStorage(): AvatarStorage & {
  uploads: string[];
  removed: string[];
} {
  const uploads: string[] = [];
  const removed: string[] = [];
  return {
    uploads,
    removed,
    async upload(slug) {
      const path = `${slug}/photo.webp`;
      uploads.push(path);
      return path;
    },
    async remove(path) {
      removed.push(path);
    },
  };
}

export function fakeRepo(
  overrides: Partial<EditAccessRepository> = {},
): EditAccessRepository {
  return {
    issueToken: async () => ({ ok: true, email: 'ana@example.com' }),
    verifyCode: async () => ({ ok: true, slug: 'abcdefgh' }),
    getEditContext: async () => ({
      slug: 'abcdefgh',
      status: 'manufactured',
      sessionExpiresAt: '2999-01-01T00:00:00Z',
      email: 'ana@example.com',
    }),
    activateMedal: async () => ({ slug: 'abcdefgh', petId: 'pet-1' }),
    ...overrides,
  };
}
