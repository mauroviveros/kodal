import { isLikelyBot } from '@/utils/bots';

import type { ScanRecorder } from './ports';

interface Deps {
  scans: ScanRecorder;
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
export function createScanService({
  scans,
  hashIp,
  onError = console.error,
}: Deps) {
  return {
    async track({
      slug,
      userAgent,
      clientAddress,
    }: ScanRequest): Promise<void> {
      if (!userAgent || isLikelyBot(userAgent)) return;
      try {
        const ipHash = clientAddress ? await hashIp(clientAddress) : undefined;
        await scans.recordScan({ slug, ipHash, userAgent });
      } catch (error) {
        onError(error);
      }
    },
  };
}

export type ScanService = ReturnType<typeof createScanService>;
