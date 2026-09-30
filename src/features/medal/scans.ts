import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/lib/database.types';

import { isLikelyBot } from './bots';

export interface RecordScanInput {
  slug: string;
  ipHash?: string;
  userAgent?: string;
}

/** Writes one scan through the record_scan RPC. Needs a service role client. */
export function recordScanWith(client: SupabaseClient<Database>) {
  return async ({ slug, ipHash, userAgent }: RecordScanInput) => {
    const { error } = await client.rpc('record_scan', {
      p_slug: slug,
      p_ip_hash: ipHash,
      p_user_agent: userAgent,
    });
    if (error) throw new Error(`record_scan failed: ${error.message}`);
  };
}

interface Deps {
  record: (input: RecordScanInput) => Promise<void>;
  /** HMAC of the IP address, so raw addresses are never stored. */
  hashIp: (ip: string) => Promise<string>;
  onError?: (error: unknown) => void;
}

export interface ScanRequest {
  slug: string;
  userAgent: string | null;
  clientAddress?: string;
}

/** Logs scans of a published medal. Never throws: logging must not break the page. */
export function createScanTracker({
  record,
  hashIp,
  onError = console.error,
}: Deps) {
  return async function trackScan({
    slug,
    userAgent,
    clientAddress,
  }: ScanRequest): Promise<void> {
    if (!userAgent || isLikelyBot(userAgent)) return;
    try {
      const ipHash = clientAddress ? await hashIp(clientAddress) : undefined;
      await record({ slug, ipHash, userAgent });
    } catch (error) {
      onError(error);
    }
  };
}
