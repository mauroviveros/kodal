# Kodal v2

Medallas con QR para mascotas: quien la encuentra escanea, ve el perfil y contacta a la familia. Idioma de la interfaz: español rioplatense (voseo, `es-AR`). Código, commits y documentación técnica en inglés, salvo `docs/` que puede ir en español.

## Stack

Astro (SSR, islas de React) · Tailwind v4 · shadcn (Base UI, preset Maia) · Supabase (Postgres, Auth, Storage, RLS) · Resend · Vercel. Detalle y decisiones abiertas en `docs/stack.md`.

## Convenciones

- Alias `@/*` apunta a `src/*`.
- Organización por función en `src/features/` (`medal/`: lo que ve quien escanea; `activation/`: el dueño demuestra su correo y activa). Cada feature guarda juntos su schema Zod, su lógica, sus plantillas y sus pruebas. `pages/` y `actions/` son adaptadores finos que importan del `index.ts` de la feature.
- La lógica que se prueba recibe sus dependencias por parámetro (`createEditAccessService({ repo, mailer, ... })`); no hay capa de puertos ni de repositorios aparte: la interfaz vive en el mismo archivo que la usa. El `index.ts` de la feature es el único lugar que lee el entorno y elige implementaciones. No agregues una capa nueva para una sola llamada a Supabase.
- `lib/` es lo compartido entre features: clientes de Supabase (`supabase.ts`, con el de service role), `mail.ts`, `crypto.ts`, `image.ts`, `format.ts`, `ip-hash.ts`. `lib/utils.ts` es solo el `cn` de shadcn.
- Los errores de negocio son `DomainError` con un código; el texto para el usuario vive solo en `features/activation/messages.ts`.
- Pruebas: `pnpm test` (Vitest, lógica pura y casos de uso con dobles de `features/activation/test-doubles.ts`) y `pnpm db:test` (pgTAP).
- Tipos de la base en `src/lib/database.types.ts`; se generan con `pnpm db:types` y no se editan a mano.
- Colores y radios siempre vía tokens de `src/styles/global.css` (`bg-primary`, `text-muted-foreground`); no hardcodear hex en componentes.
- Estados con los tokens semánticos: `success`, `info`, `warning`, `danger`.
- Iconos: `lucide-react`.
- Fuentes con la Fonts API de Astro (`fonts` en `astro.config.mjs`, componente `<Font />` en el layout). Inter, autoalojada desde Fontsource. No importar paquetes `@fontsource-*` ni enlaces a Google Fonts.
- Las rutas dinámicas (`m/[alias]`) usan `export const prerender = false`.
- La `SUPABASE_SERVICE_ROLE_KEY` es solo del servidor.
- Antes de dar algo por terminado: `pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm test` y `pnpm build`.

## Commits

Conventional Commits con gitmoji en shortcode y en inglés: `feat(scope): :sparkles: add thing`. A nombre del usuario.

## Astro

- Servidor de desarrollo en segundo plano: `astro dev --background`. Se gestiona con `astro dev stop`, `astro dev status` y `astro dev logs`.
- Documentación: https://docs.astro.build
