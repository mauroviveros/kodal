import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database';

export interface RecordScanInput {
  slug: string;
  ipHash?: string;
  userAgent?: string;
}

/** Scan logging. Needs a service role client. */
export function createScansRepository(client: SupabaseClient<Database>) {
  return {
    async recordScan({
      slug,
      ipHash,
      userAgent,
    }: RecordScanInput): Promise<void> {
      const { error } = await client.rpc('record_scan', {
        p_slug: slug,
        p_ip_hash: ipHash,
        p_user_agent: userAgent,
      });
      if (error) throw new Error(`record_scan failed: ${error.message}`);
    },
  };
}

export type ScansRepository = ReturnType<typeof createScansRepository>;
