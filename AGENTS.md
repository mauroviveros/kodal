# AGENTS.md

Reglas para cualquier agente (y persona) que trabaje en Kodal. `CLAUDE.md` es un symlink a
este archivo. Solo va lo que no se deduce del código ni lo chequea una herramienta.

## Antes de empezar

- Leé la rebanada en curso (▶) del [ROADMAP](./docs/ROADMAP.md). No leas el resto.
- Si necesitás el porqué de algo ya hecho, buscalo en el [HISTORIAL](./docs/HISTORIAL.md)
  (`grep`), no lo leas entero.
- v1 y v2 están en los tags `legacy-v1` y `legacy-v2`: lo que sirva se trae con
  `git show legacy-v2:<ruta>` cuando una rebanada lo necesite, no antes.

## Cómo trabajamos

El proceso (bloques, paradas, tests, seguridad, diseño de pantallas y cierre de rebanada)
está en la skill **`mviveros:slice`**: usala para cualquier bloque del ROADMAP.

- Los comandos que instalan o inician herramientas los corre Mauro: el agente da el
  comando exacto, qué hace y qué versión instala, y espera.
- Dev server en segundo plano: `astro dev --background` (`astro dev stop|status|logs`).

## Una rebanada está lista cuando

- [ ] Cumple los _Listo cuando_ del ROADMAP y cubre error, vacío y carga.
- [ ] Pasan `pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm lint:tokens`, `pnpm test`
      y `pnpm build`.
- [ ] Tiene su entrada en el HISTORIAL y salió del ROADMAP, en el mismo cambio.
- [ ] Mauro la revisó.

## Commits

- Una branch por rebanada; nada directo en `main`. El ruleset "main protegida" exige PR
  con squash merge, CI `checks` en verde y las conversaciones resueltas.
- Skill **`mviveros:commit`**: Conventional Commits con gitmoji en shortcode, en inglés.
- **El agente commitea y pushea la branch de la rebanada y abre el PR.** Rutas exactas,
  un commit por cambio lógico, nunca `--force` ni push a `main`. Mauro revisa el código en
  el PR y hace el merge.

## Documentos

| Documento                                        | Decide sobre           |
| ------------------------------------------------ | ---------------------- |
| [`docs/PRODUCT.md`](./docs/PRODUCT.md)           | Usuarios, voz y textos |
| [`docs/ARQUITECTURA.md`](./docs/ARQUITECTURA.md) | Decisiones técnicas    |
| [`docs/ROADMAP.md`](./docs/ROADMAP.md)           | Qué se hace ahora      |
| [`docs/HISTORIAL.md`](./docs/HISTORIAL.md)       | Qué se hizo y por qué  |

Si dos se contradicen, decide el de la tabla y el otro se corrige en el mismo cambio.

## Convenciones

- **Idioma:** la interfaz en español rioplatense (voseo, `es-AR`). Los **comentarios del
  código, siempre en español**. Nombres en el código, commits y títulos de PR en inglés.
- **Nombres:** `snake_case` en la base, con tablas en plural (`medals`, `pet_id`,
  `created_at`); `camelCase` en TypeScript, y Drizzle traduce (`petId: text('pet_id')`);
  `kebab-case` en URLs y archivos (`public-medal.ts`); `PascalCase` en componentes `.astro`.
- **Sin React:** páginas `.astro` y componentes de Starwind UI (`src/components/starwind/`).
  La interactividad es un `<script>` chico por página. Una isla de React solo si una
  pantalla lo justifica, y se decide antes.
- **Estilo:** colores, radios y fuente solo por los tokens de `src/styles/starwind.css`
  (dirección "F · Plaza cálida"). Iconos de Tabler. Fuentes con la Fonts API de Astro.
- **Organización:** cada funcionalidad en `src/features/<feature>/` con su lógica y sus
  pruebas; `pages/` y `actions/` solo importan de su `index.ts`. Lógica pura sin entorno
  en `src/utils/`.
- **Datos:** esquema en `src/db/schema.ts`; la migración se genera con `pnpm db:generate`
  y nunca se escribe a mano. D1 no tiene transacciones interactivas: varias escrituras
  van con `db.batch()`, y reclamar una medalla es un solo
  `UPDATE medals SET status = 'active', pet_id = ? WHERE slug = ? AND status = 'unclaimed'`
  que vale solo si cambió una fila.
- **Permisos (no hay RLS):** toda lectura o escritura de datos del dueño pasa por una
  función de `features/` que recibe el `userId` de la sesión y filtra por él, con una
  prueba de que otro usuario no puede leerla ni cambiarla. La página pública usa su propia
  consulta, solo con los campos visibles.
- **Better Auth en Workers:** instancia por pedido; el código se verifica solo por
  `/api/auth/*` (no en una Action que redirige); límite de intentos guardado en la base.
- **Claves:** en `.dev.vars` en local y con `wrangler secret put` en producción; nunca en
  el código ni en `wrangler.jsonc`.
- **Scripts:** un script nuevo en `package.json` suma su línea en la tabla de comandos del
  README.

Un atajo con límite conocido lleva:

```ts
// shortcut: <límite>, <cuándo cambiarlo>
```

## Skills y revisores de ECC para este stack

- **Skills:** `astro`, `workers-best-practices`, `starwind-ui`, `better-auth-best-practices`,
  `better-auth-security-best-practices`, `zod`, `accessibility`.
- **Revisores:** `ecc:typescript-reviewer`, `ecc:code-reviewer`, `ecc:security-reviewer`
  (auth, permisos, datos personales, subida de fotos) y `ecc:database-reviewer` (esquema y
  consultas). No aplican los de React, Python u otros lenguajes.

## Comandos

| Comando                 | Qué hace                                   |
| ----------------------- | ------------------------------------------ |
| `pnpm dev`              | Servidor de desarrollo en `localhost:4321` |
| `pnpm fix`              | Arregla lint, formato e imports de una vez |
| `pnpm check`            | Tipos de `.ts` y `.astro`                  |
| `pnpm test`             | Pruebas de Vitest                          |
| `pnpm db:generate`      | Migración SQL desde `src/db/schema.ts`     |
| `pnpm db:migrate:local` | Aplica las migraciones al D1 local         |
