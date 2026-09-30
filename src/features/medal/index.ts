// Public side of a medal: what a finder sees after scanning the QR.
import { hashIp } from '@/lib/ip-hash';
import { supabase, supabaseAdmin } from '@/lib/supabase';

import { createScanTracker, recordScanWith } from './scans';
import { type PublicMedal, publicMedalSchema } from './schema';

export type { PublicMedal, PublishedMedal } from './schema';
export { isPublished } from './schema';

/** Reads the public medal through the anon-safe get_public_profile RPC. */
export async function getPublicMedal(ref: string): Promise<PublicMedal> {
  const { data, error } = await supabase.rpc('get_public_profile', {
    p_ref: ref,
  });
  if (error) throw new Error(`get_public_profile failed: ${error.message}`);
  return publicMedalSchema.parse(data);
}

export const trackScan = createScanTracker({
  record: recordScanWith(supabaseAdmin),
  hashIp,
});
