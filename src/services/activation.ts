import {
  type ActivationInput,
  toContactPayload,
  toPetPayload,
} from '@/schemas/activation';
import { InvalidImageError } from '@/utils/image';

import { DomainError } from './errors';
import type { AvatarStorage, EditAccessRepository } from './ports';

interface Deps {
  repo: Pick<EditAccessRepository, 'getEditContext' | 'activateMedal'>;
  storage: AvatarStorage;
  hash: (value: string) => Promise<string>;
  processAvatar: (input: Uint8Array) => Promise<Uint8Array>;
}

/** Turns a `manufactured` medal into an `active` one, with its pet, contact and photo. */
export function createActivationService({
  repo,
  storage,
  hash,
  processAvatar,
}: Deps) {
  return {
    async activate(
      sessionToken: string,
      input: ActivationInput,
    ): Promise<{ slug: string }> {
      const sessionHash = await hash(sessionToken);

      const context = await repo.getEditContext(sessionHash);
      if (!context) throw new DomainError('invalid_session');
      if (context.status !== 'manufactured')
        throw new DomainError('not_activatable');

      let avatarPath: string | undefined;
      if (input.avatar && input.avatar.size > 0) {
        try {
          const bytes = await processAvatar(
            new Uint8Array(await input.avatar.arrayBuffer()),
          );
          avatarPath = await storage.upload(context.slug, bytes);
        } catch (error) {
          if (error instanceof InvalidImageError)
            throw new DomainError('invalid_image');
          throw error;
        }
      }

      try {
        const { slug } = await repo.activateMedal({
          sessionHash,
          pet: toPetPayload(input, avatarPath),
          contact: toContactPayload(input),
        });
        return { slug };
      } catch (error) {
        // Compensation: do not leave an orphan photo behind.
        if (avatarPath) await storage.remove(avatarPath).catch(() => undefined);
        throw error;
      }
    },
  };
}

export type ActivationService = ReturnType<typeof createActivationService>;
