// @ts-check

import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Configuración: https://astro.build/config
export default defineConfig({
  // Las URL canónicas y de Open Graph siempre apuntan acá, también en staging.
  site: 'https://kodal.pet',

  // Las sesiones las maneja Better Auth: las de Astro sobre KV quedan apagadas.
  session: false,

  // Las fotos se recortan en el navegador: no hace falta el binding de Cloudflare Images.
  adapter: cloudflare({ imageService: 'passthrough' }),

  vite: {
    plugins: [tailwindcss()],
  },
});
