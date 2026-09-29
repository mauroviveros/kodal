# Kodal

Siempre vuelven a casa. Medallas con QR para que quien encuentre a una mascota pueda ver su perfil y contactar a la familia en segundos, sin app.

## Requisitos

- Node.js 22.12 o superior
- pnpm
- Docker (para Supabase en local)

## Puesta en marcha

```bash
pnpm install
cp .env.example .env
pnpm dlx supabase start
pnpm dev
```

La app corre en `http://localhost:4321`.

## Variables de entorno

| Variable | Uso |
| :-- | :-- |
| `PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `PUBLIC_SUPABASE_ANON_KEY` | Clave pública del cliente |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave de servidor. Nunca exponerla al cliente |
| `RESEND_API_KEY` | Envío de correos (enlaces de edición) |
| `TURNSTILE_SECRET_KEY` / `PUBLIC_TURNSTILE_SITE_KEY` | Anti-abuso en formularios |

## Comandos

| Comando | Acción |
| :-- | :-- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción |
| `pnpm preview` | Previsualizar el build |
| `pnpm check` | Chequeo de tipos de Astro y TypeScript |
| `pnpm db:types` | Regenerar `src/types/database.ts` desde la base local |

## Documentación

- [Stack tecnológico](docs/stack.md)

## Licencia

MIT
