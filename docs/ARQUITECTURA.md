# Kodal — Arquitectura

> Una página. Cada decisión con su porqué. El modelo de datos no va acá: la verdad
> está en `src/db/schema.ts` y en `drizzle/`.

## Stack

| Pieza     | Elección                                                                                                                             | Por qué                                                                                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework | Astro (SSR) con TypeScript, sin React                                                                                                | Es lo que Mauro lee con soltura. Las páginas salen como HTML; la interactividad es JS chico por página, no un framework de cliente                                              |
| UI        | Tailwind v4 + Starwind UI (componentes `.astro` copiados al proyecto), iconos Tabler                                                 | Como shadcn pero nativo de Astro: sin hidratar React, con un runtime accesible chico. Tokens compatibles con shadcn en `src/styles/starwind.css`                                |
| Datos     | Cloudflare D1 (SQLite) + Drizzle ORM                                                                                                 | Esquema, consultas y migraciones en TypeScript. El volumen de Kodal entra cómodo en SQLite                                                                                      |
| Auth      | Better Auth con código por correo (plugin `emailOTP`) y adaptador de Drizzle                                                         | Librería mantenida: sesiones, códigos y límites ya resueltos. En v2 eran tablas propias y fue la fuente de los bugs de seguridad                                                |
| Fotos     | Cloudflare R2                                                                                                                        | Mismo proveedor y binding nativo. Se recortan a 512 px WebP en el navegador (el re-encode quita el EXIF); `sharp` no corre en Workers                                           |
| Correo    | Resend                                                                                                                               | Funciona por `fetch` en Workers. Cloudflare Email Service sigue en beta y exige el plan pago. Cómo se arman las plantillas se decide en R2                                      |
| QR        | `uqr` (SVG, sin dependencias)                                                                                                        | Solo para generar los lotes de fábrica, con corrección de errores nivel H                                                                                                       |
| Hosting   | Cloudflare Workers (`@astrojs/cloudflare`)                                                                                           | Permite uso comercial sin plan pago, y D1, R2 y Workers comparten bindings                                                                                                      |
| Tests     | Vitest (lógica pura y servicios contra un D1 local con `@cloudflare/vitest-pool-workers`), Playwright para el circuito de activación | Los permisos se prueban contra la base real, no con dobles. Hasta R2 la lectura pública usa una base falsa: `vitest-pool-workers` 0.23 pide Vitest 4 y el proyecto usa Vitest 5 |

## Capas

```
QR → /m/[slug] (página Astro, SSR) ──┐
Formularios HTML → Astro Action ─────────┤→ src/features/<feature>/ → Drizzle → D1
/api/auth/* → Better Auth ───────────────┘                         └→ R2, Resend
```

- `pages/` y `actions/` son adaptadores finos que importan del `index.ts` de cada
  feature (convención de v2 que se conserva).
- **Quién autoriza:** no hay RLS. Toda lectura o escritura de datos del dueño pasa por
  una función de `features/` que recibe el `userId` de la sesión y filtra por él. Una
  prueba por cada una verifica que otro usuario no puede leer ni cambiar esa medalla.
- La página pública lee solo los campos que el dueño marcó como visibles, con una
  consulta propia; nunca reutiliza la del panel.
- Lógica pura (teléfono, fechas, texto) en `src/utils/`, sin entorno ni red.
- **D1 no tiene transacciones interactivas** (`db.transaction()` no anda): reclamar una
  medalla es un solo
  `UPDATE medals SET status = 'active', pet_id = ? WHERE slug = ? AND status = 'unclaimed'`
  que se da por bueno solo si cambió una fila. La medalla llega al dueño por su mascota,
  no por una columna de dueño propia; varias escrituras juntas van con `db.batch()`. La réplica de lectura
  queda apagada.
- **Better Auth en Workers:** la instancia se arma por pedido (el binding de D1 solo
  existe ahí); el código se verifica solo por `/api/auth/*`, nunca en una Action que
  redirige (se pierden las cookies); el middleware deja la sesión en `locals`. Límite
  de intentos guardado en la base (`rateLimit.storage: "database"`) y la IP desde
  `cf-connecting-ip`. Su esquema sale de `better-auth generate` y entra por Drizzle Kit.
- **Fotos:** el servidor no confía en el recorte del navegador: verifica que los
  primeros bytes sean WebP, limita el tamaño (~300 KB), guarda con clave aleatoria y se
  sirven desde un dominio público de R2 aparte, con `Content-Type` fijo y `nosniff`.
  Al reemplazar una foto se borra la anterior.
- **Slugs:** aleatorios, de al menos 64 bits, nunca secuenciales.
- **Visibilidad:** cada canal de contacto arranca oculto en el esquema (`default false`).
- **Escaneos:** no se registran en el MVP. Si vuelven, con `ctx.waitUntil` y filtro de
  bots, o con Workers Analytics Engine.

## Entornos y claves

- **Local:** `astro dev` con los bindings emulados (D1 y R2 locales de Wrangler). Claves
  en `.dev.vars` (fuera de git). Los correos se imprimen en consola o van al modo de
  prueba de Resend.
- **Staging:** un Worker aparte (`kodal-staging`) con su propia D1, R2 y claves. Las
  versiones preview por PR comparten los bindings de producción y fallan los orígenes
  de Better Auth, así que el login se prueba en staging.
- **Producción:** `kodal.pet`. Claves con `wrangler secret put`: `BETTER_AUTH_SECRET`,
  `RESEND_API_KEY` e `IP_HASH_SECRET`. Ninguna en el código ni en `wrangler.jsonc`.

## Calidad y CI

En cada PR (GitHub Actions): `check`, `lint`, `format:check`, `test` y `build`, más:

- **Migraciones al día:** `drizzle-kit generate` no debe producir cambios
  (`git diff --exit-code drizzle/`).
- **Solo tokens de color:** `grep` que falla si aparece un hex o una clase de color de
  Tailwind fuera de `global.css` y de `emails/`.
- `main` protegida: PR obligatorio y CI en verde.

## Preguntas abiertas

- **Plan de Workers:** el gratuito limita el CPU a 10 ms por pedido; si Better Auth o
  el render lo superan, se pasa al pago (USD 5/mes). Lo destraba medir en F0.
- **Plantillas de correo:** React Email (traería React solo del lado del servidor), la
  Container API de Astro o HTML simple. Se decide en R2 con la primera plantilla.
- **Anti-abuso del código por correo:** el límite de Better Auth en la base, con una
  prueba que lo alcance; Turnstile si aparece abuso.
- **Medallas de v1:** sus QR se migran más adelante, no en el MVP.
