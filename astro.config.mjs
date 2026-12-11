// @ts-check

import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';

// Configuración: https://astro.build/config
export default defineConfig({
  // Las URL canónicas y de Open Graph siempre apuntan acá, también en staging.
  site: 'https://kodal.pet',

  // Las sesiones las maneja Better Auth: las de Astro sobre KV quedan apagadas.
  session: false,

  // Las fotos se recortan en el navegador: no hace falta el binding de Cloudflare Images.
  adapter: cloudflare({ imageService: 'passthrough' }),

  // Nunito autoalojada desde Fontsource; el layout la carga con <Font />.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Nunito',
      cssVariable: '--font-nunito',
      weights: ['400 800'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
