import { describe, expect, it, vi } from 'vitest';

import { createScanService } from './scans';

const browser =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 Safari/604.1';

describe('scan service', () => {
  it('records a scan with the hashed IP, never the raw one', async () => {
    const recordScan = vi.fn(async () => undefined);
    const service = createScanService({
      scans: { recordScan },
      hashIp: async (ip) => `hmac(${ip})`,
    });

    await service.track({
      slug: 'abcdefgh',
      userAgent: browser,
      clientAddress: '203.0.113.7',
    });

    expect(recordScan).toHaveBeenCalledWith({
      slug: 'abcdefgh',
      ipHash: 'hmac(203.0.113.7)',
      userAgent: browser,
    });
  });

  it('skips bots and requests without a user agent', async () => {
    const recordScan = vi.fn(async () => undefined);
    const service = createScanService({
      scans: { recordScan },
      hashIp: async (ip) => ip,
    });

    await service.track({
      slug: 'abcdefgh',
      userAgent: 'WhatsApp/2.23',
      clientAddress: '1.2.3.4',
    });
    await service.track({
      slug: 'abcdefgh',
      userAgent: null,
      clientAddress: '1.2.3.4',
    });

    expect(recordScan).not.toHaveBeenCalled();
  });

  it('swallows failures so the page still renders', async () => {
    const onError = vi.fn();
    const service = createScanService({
      scans: { recordScan: async () => Promise.reject(new Error('db down')) },
      hashIp: async (ip) => ip,
      onError,
    });

    await expect(
      service.track({ slug: 'abcdefgh', userAgent: browser }),
    ).resolves.toBeUndefined();
    expect(onError).toHaveBeenCalledOnce();
  });
});
