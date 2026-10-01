import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/lib/database.types';
import { InvalidImageError } from '@/utils/image';

import type { EditAccessRepository } from './access';
import { DomainError } from './errors';
import { type ProfileInput, toContactPayload, toPetPayload } from './schema';

const BUCKET = 'pet-avatars';

export interface AvatarStorage {
  /** Stores a processed avatar and returns its path inside the bucket. */
  upload(slug: string, bytes: Uint8Array): Promise<string>;
  remove(path: string): Promise<void>;
}

/** Avatars in the public pet-avatars bucket. Uploads need a service role client. */
export function createAvatarStorage(
  client: SupabaseClient<Database>,
): AvatarStorage {
  return {
    async upload(slug, bytes) {
      // The pet does not exist yet when the photo is uploaded, so the medal slug scopes the path.
      const path = `${slug}/${crypto.randomUUID()}.webp`;
      const { error } = await client.storage.from(BUCKET).upload(path, bytes, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      });
      if (error) throw new Error(`Avatar upload failed: ${error.message}`);
      return path;
    },

    async remove(path) {
      const { error } = await client.storage.from(BUCKET).remove([path]);
      if (error) throw new Error(`Avatar removal failed: ${error.message}`);
    },
  };
}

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
      input: ProfileInput,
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
            throw new DomainError(
              error.reason === 'too_large'
                ? 'photo_too_large'
                : 'invalid_image',
            );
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
