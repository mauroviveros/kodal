# Kodal v2

Medallas con QR para mascotas: quien la encuentra escanea, ve el perfil y contacta a la familia. Idioma de la interfaz: español rioplatense (voseo, `es-AR`). Código, commits y documentación técnica en inglés, salvo `docs/` que puede ir en español.

## Stack

Astro (SSR, islas de React) · Tailwind v4 · shadcn (Base UI, preset Maia) · Supabase (Postgres, Auth, Storage, RLS) · Resend · Vercel. Detalle y decisiones abiertas en `docs/stack.md`.

## Convenciones

- Alias `@/*` apunta a `src/*`.
- Organización por función en `src/features/` (`medal/`: lo que ve quien escanea; `activation/`: el dueño demuestra su correo y activa). Cada feature guarda juntos su schema Zod, su lógica y sus pruebas. `pages/` y `actions/` son adaptadores finos que importan del `index.ts` de la feature.
- La lógica que se prueba recibe sus dependencias por parámetro (`createEditAccessService({ repo, mailer, ... })`); no hay capa de puertos ni de repositorios aparte: la interfaz vive en el mismo archivo que la usa. El `index.ts` de la feature es el único lugar que lee el entorno y elige implementaciones. No agregues una capa nueva para una sola llamada a Supabase.
- `lib/` es la infraestructura compartida entre features: lo que lee el entorno, habla con un servicio o depende del framework. Clientes de Supabase (`supabase.ts`, con el de service role), `mail.ts`, `ip-hash.ts`, `action-errors.ts` y los tipos generados. `lib/utils.ts` es solo el `cn` de shadcn.
- `utils/` son funciones puras compartidas: sin entorno, sin red y probadas directo con Vitest. Un archivo por tema (`phone.ts`, `crypto.ts`, `image.ts`), sin `index.ts` que las reexporte.
- `constants/` son datos estáticos que usa más de una feature, sin lógica ni entorno: `enums.ts` (valores y tipos de los enums de Postgres, desde `Constants` de los tipos generados; no escribir listas literales), `pets.ts` (etiquetas y textos de mascota) y `site.ts` (nombre, lema y metadatos por defecto). Lo que usa una sola feature se queda en la feature.
- `emails/` son las plantillas de correo con React Email, compartidas entre features; el layout común (marca, tarjeta, pie y paleta) en `emails/_components/`. Cada plantilla exporta por defecto el componente con sus `PreviewProps` y una función `render…` que devuelve asunto, HTML y texto plano (`MailContent`) desde el mismo componente. Los colores van en hex inline: los clientes de correo no leen variables CSS.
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

## Forma de trabajo

- Construir por bloques pequeños: una función, un componente, una action o una migración a la vez. Nunca la app completa ni una fase entera de una sola vez.
- Un bloque es la unidad más chica que se puede verificar sola, y termina con `pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm test` y `pnpm build` en verde.
- Ante un pedido grande ("la fase 1", "la página de edición"), primero proponer la lista de bloques en orden de dependencia, sin escribir código.
- Al terminar cada bloque, mostrar qué cambió y esperar el OK antes de seguir con el próximo.
- Los cambios mecánicos (renombres, mover carpetas, actualizar imports) también van por partes: por ejemplo, una carpeta o una feature a la vez, cada una en verde.
- Commits solo cuando el usuario los pide, y agrupados por cambio lógico, no por bloque: un commit puede cubrir varios bloques y un conjunto de cambios puede repartirse en más de un commit. Proponer el commit al cerrar algo coherente (por ejemplo, un ítem del roadmap), no después de cada bloque.

## Commits

Conventional Commits con gitmoji en shortcode y en inglés: `feat(scope): :sparkles: add thing`. A nombre del usuario.

## Astro

- Servidor de desarrollo en segundo plano: `astro dev --background`. Se gestiona con `astro dev stop`, `astro dev status` y `astro dev logs`.
- Documentación: https://docs.astro.build
