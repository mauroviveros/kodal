import type { SupabaseClient } from '@supabase/supabase-js';

import { type PublicMedal, publicMedalSchema } from '@/schemas/medal';
import type { Database } from '@/types/database';

/** Read access to the public medal (anon-safe RPC). */
export function createMedalsRepository(client: SupabaseClient<Database>) {
  return {
    async getPublic(ref: string): Promise<PublicMedal> {
      const { data, error } = await client.rpc('get_public_profile', {
        p_ref: ref,
      });
      if (error) throw new Error(`get_public_profile failed: ${error.message}`);
      return publicMedalSchema.parse(data);
    },
  };
}

export type MedalsRepository = ReturnType<typeof createMedalsRepository>;
