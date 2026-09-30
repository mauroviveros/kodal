import type { SupabaseClient } from "@supabase/supabase-js";
import { publicProfileSchema, type PublicProfile } from "@/schemas/profile";
import type { Database } from "@/types/database";

/** Read access to the public medal profile (anon-safe RPC). */
export function createMedalsRepository(client: SupabaseClient<Database>) {
  return {
    async getPublicProfile(ref: string): Promise<PublicProfile> {
      const { data, error } = await client.rpc("get_public_profile", { p_ref: ref });
      if (error) throw new Error(`get_public_profile failed: ${error.message}`);
      return publicProfileSchema.parse(data);
    },
  };
}

export type MedalsRepository = ReturnType<typeof createMedalsRepository>;
