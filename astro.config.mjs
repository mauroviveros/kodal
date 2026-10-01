// @ts-check
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Canonical and Open Graph URLs always point here, also on Vercel preview deployments.
  site: 'https://kodal.pet',
  output: 'server',
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
  },

  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],

  env: {
    schema: {
      PUBLIC_SUPABASE_URL: envField.string({
        context: 'client',
        access: 'public',
      }),
      PUBLIC_SUPABASE_ANON_KEY: envField.string({
        context: 'client',
        access: 'public',
      }),
      SUPABASE_SERVICE_ROLE_KEY: envField.string({
        context: 'server',
        access: 'secret',
      }),
      IP_HASH_SECRET: envField.string({ context: 'server', access: 'secret' }),
      MAIL_TRANSPORT: envField.enum({
        context: 'server',
        access: 'secret',
        values: ['smtp', 'resend'],
        default: 'smtp',
      }),
      MAIL_FROM: envField.string({
        context: 'server',
        access: 'secret',
        default: 'Kodal <no-reply@kodal.pet>',
      }),
      SMTP_HOST: envField.string({
        context: 'server',
        access: 'secret',
        default: '127.0.0.1',
      }),
      SMTP_PORT: envField.number({
        context: 'server',
        access: 'secret',
        default: 54325,
      }),
      RESEND_API_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
    },
  },

  security: {
    // Room for a 4 MB photo (AVATAR_MAX_BYTES) plus the other fields, and still under
    // the 4.5 MB request limit of Vercel Functions. The default is 1 MB.
    actionBodySizeLimit: 4 * 1024 * 1024 + 64 * 1024,
  },

  adapter: vercel(),
});
