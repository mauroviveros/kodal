<div align="center">

![Kodal](https://drive.google.com/thumbnail?id=1ZV9hWRPUsCZ_XPdUsrJckuGWlSVeEcvx&sz=w960)

# [Kodal](https://kodal.pet/)

**Siempre vuelven a casa.**

Medallas con QR para mascotas: quien la encuentra escanea, ve su perfil y contacta a la
familia en segundos. Sin app y sin batería.

[![CI](https://github.com/mauroviveros/kodal/actions/workflows/ci.yml/badge.svg)](https://github.com/mauroviveros/kodal/actions/workflows/ci.yml)
![GitHub last commit](https://img.shields.io/github/last-commit/mauroviveros/kodal?logo=git)
![GitHub Repo stars](https://img.shields.io/github/stars/mauroviveros/kodal)

[![Astro](https://img.shields.io/badge/astro-%232C2052.svg?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-F38020?style=for-the-badge&logo=cloudflareworkers&logoColor=white)](https://workers.cloudflare.com/)
[![Cloudflare D1](https://img.shields.io/badge/Cloudflare%20D1-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/d1/)
[![Drizzle](https://img.shields.io/badge/drizzle-%23C5F74F.svg?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Better Auth](https://img.shields.io/badge/Better%20Auth-%23000000.svg?style=for-the-badge&logo=betterauth&logoColor=white)](https://www.better-auth.com/)

[![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Starwind UI](https://img.shields.io/badge/Starwind%20UI-%230F172A.svg?style=for-the-badge)](https://starwind.dev/)
[![Resend](https://img.shields.io/badge/resend-%23000000.svg?style=for-the-badge&logo=resend&logoColor=white)](https://resend.com/)
[![Biome](https://img.shields.io/badge/biome-%2360A5FA.svg?style=for-the-badge&logo=biome&logoColor=white)](https://biomejs.dev/)
[![Vitest](https://img.shields.io/badge/vitest-%236E9F18.svg?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-%234a4a4a.svg?style=for-the-badge&logo=pnpm&logoColor=f69220)](https://pnpm.io/)

</div>

## ✨ Qué hace

- 🔎 **Quien encuentra** a una mascota escanea su medalla y llama, le escribe por WhatsApp
  o le manda un correo a la familia, sin registrarse.
- 🐾 **El dueño** activa la medalla con un código que le llega por correo, carga a su
  mascota y elige qué datos de contacto se muestran.
- 🚨 **Modo perdido:** el perfil avisa que la mascota se perdió y dónde.

> v3 está en construcción. v1 y v2 siguen en los tags `legacy-v1` y `legacy-v2`.

## 📦 Requisitos

- [Node.js](https://nodejs.org/) 22.23 o superior (la CI usa la 26 LTS)
- [pnpm](https://pnpm.io/) 12

No hace falta Docker ni una cuenta de Cloudflare para desarrollar: Wrangler emula D1 en tu
máquina.

## 🚀 Puesta en marcha

```bash
pnpm install
pnpm db:migrate:local
pnpm dev
```

La app corre en `http://localhost:4321`.

## ⚙️ Variables de entorno

Todavía no hay ninguna. Las claves (`BETTER_AUTH_SECRET`, `RESEND_API_KEY`,
`IP_HASH_SECRET`) llegan con la activación: van en `.dev.vars` en local (fuera de git) y con
`wrangler secret put` en producción.

## 🧞 Comandos

| Comando                 | Qué hace                                                                          |
| :---------------------- | :-------------------------------------------------------------------------------- |
| `pnpm dev`              | Servidor de desarrollo en `localhost:4321`, sobre workerd (el runtime de Workers) |
| `pnpm build`            | Build de producción en `dist/`                                                    |
| `pnpm preview`          | Sirve el build de `dist/` para revisarlo antes de desplegar                       |
| `pnpm astro ...`        | CLI de Astro (`pnpm astro add ...`, `pnpm astro dev stop`)                        |
| `pnpm generate-types`   | Genera los tipos de los bindings de `wrangler.jsonc`                              |
| `pnpm check`            | Revisa los tipos de `.ts` y `.astro`                                              |
| `pnpm lint`             | Lint con Biome, templates `.astro` incluidos                                      |
| `pnpm lint:tokens`      | Falla si hay colores sueltos fuera de los tokens de diseño                        |
| `pnpm format`           | Formatea todo con Biome                                                           |
| `pnpm format:check`     | Revisa el formato sin cambiar archivos                                            |
| `pnpm fix`              | Arregla de una vez lint, formato y orden de imports                               |
| `pnpm test`             | Corre las pruebas de Vitest                                                       |
| `pnpm test:watch`       | Corre las pruebas y las repite al guardar                                         |
| `pnpm db:generate`      | Genera la migración SQL en `drizzle/` a partir de `src/db/schema.ts`              |
| `pnpm db:migrate:local` | Aplica las migraciones pendientes al D1 local                                     |

## 🗂️ Documentación

| Documento                            | Qué cuenta                                     |
| :----------------------------------- | :--------------------------------------------- |
| [Producto](docs/PRODUCT.md)          | Para quién es, principios, voz y accesibilidad |
| [Arquitectura](docs/ARQUITECTURA.md) | El stack y el porqué de cada decisión          |
| [Roadmap](docs/ROADMAP.md)           | Qué se hace ahora y qué sigue                  |
| [Historial](docs/HISTORIAL.md)       | Qué se hizo y por qué                          |
| [AGENTS.md](AGENTS.md)               | Reglas para trabajar en el repo                |

## 🛠️ Cómo se construye

Kodal se construye con [Claude Code](https://claude.com/claude-code), con un método que deja
las decisiones en manos humanas:

- **Rebanadas verticales:** cada funcionalidad va de punta a punta, de la base a la
  pantalla, con datos reales. Nada de pantallas con datos inventados ni backend sin vista.
- **Bloques chicos con parada:** una tabla, un endpoint o una pantalla por vez. Cada bloque
  termina con los chequeos en verde y no se sigue hasta que lo pruebo.
- **Las decisiones las tomo yo:** el stack, el diseño y cada cambio de rumbo se discuten y
  quedan registrados con su porqué en el [historial](docs/HISTORIAL.md).
- **Todo entra por PR:** `main` está protegida; cada cambio pasa por la CI y por mi
  revisión antes del merge.
