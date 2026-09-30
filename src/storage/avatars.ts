import type { SupabaseClient } from '@supabase/supabase-js';

import type { AvatarStorage } from '@/services/ports';
import type { Database } from '@/types/database';

const BUCKET = 'pet-avatars';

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
