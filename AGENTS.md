# Kodal v2

Medallas con QR para mascotas: quien la encuentra escanea, ve el perfil y contacta a la familia. Idioma de la interfaz: español rioplatense (voseo, `es-AR`). Código, commits y documentación técnica en inglés, salvo `docs/` que puede ir en español.

## Stack

Astro (SSR, islas de React) · Tailwind v4 · shadcn (Base UI, preset Maia) · Supabase (Postgres, Auth, Storage, RLS) · Resend · Vercel. Detalle y decisiones abiertas en `docs/stack.md`.

## Convenciones

- Alias `@/*` apunta a `src/*`.
- Tipos de la base en `src/types/database.ts`; se generan con `pnpm db:types` y no se editan a mano. Tipos propios en `src/types/index.ts`.
- Colores y radios siempre vía tokens de `src/styles/global.css` (`bg-primary`, `text-muted-foreground`); no hardcodear hex en componentes.
- Estados con los tokens semánticos: `success`, `info`, `warning`, `danger`.
- Iconos: `lucide-react`.
- Fuentes con la Fonts API de Astro (`fonts` en `astro.config.mjs`, componente `<Font />` en el layout). Inter, autoalojada desde Fontsource. No importar paquetes `@fontsource-*` ni enlaces a Google Fonts.
- Las rutas dinámicas (`m/[alias]`) usan `export const prerender = false`.
- La `SUPABASE_SERVICE_ROLE_KEY` es solo del servidor.
- Antes de dar algo por terminado: `pnpm check` y `pnpm build`.

## Commits

Conventional Commits con gitmoji en shortcode y en inglés: `feat(scope): :sparkles: add thing`. A nombre del usuario, sin firma de co-autor.

## Astro

- Servidor de desarrollo en segundo plano: `astro dev --background`. Se gestiona con `astro dev stop`, `astro dev status` y `astro dev logs`.
- Documentación: https://docs.astro.build
