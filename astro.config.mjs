// @ts-check
import { defineConfig } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  // Canonical and Open Graph URLs always point here, also on staging.
  site: 'https://kodal.pet',
  // Better Auth owns sessions, so Astro's KV-backed sessions stay off.
  session: false,
  // Photos are cropped in the browser; no Cloudflare Images binding needed.
  adapter: cloudflare({ imageService: 'passthrough' }),
});