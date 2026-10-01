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
pnpm supabase start
pnpm dev
```

La app corre en `http://localhost:4321`.

## Variables de entorno

| Variable                                             | Uso                                                                                             |
| :--------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `PUBLIC_SUPABASE_URL`                                | URL del proyecto Supabase                                                                       |
| `PUBLIC_SUPABASE_ANON_KEY`                           | Clave pública del cliente                                                                       |
| `SUPABASE_SERVICE_ROLE_KEY`                          | Clave de servidor. Nunca exponerla al cliente                                                   |
| `IP_HASH_SECRET`                                     | Secreto para hashear (HMAC) las IP de los escaneos. Cualquier cadena larga y aleatoria          |
| `MAIL_TRANSPORT`                                     | `smtp` (Mailpit en local, por defecto) o `resend` (producción)                                  |
| `MAIL_FROM`                                          | Remitente de los correos                                                                        |
| `SMTP_HOST` / `SMTP_PORT`                            | SMTP de desarrollo (Mailpit: `127.0.0.1:54325`). Los correos se ven en `http://localhost:54324` |
| `RESEND_API_KEY`                                     | Obligatoria si `MAIL_TRANSPORT=resend`                                                          |
| `TURNSTILE_SECRET_KEY` / `PUBLIC_TURNSTILE_SITE_KEY` | Anti-abuso en formularios                                                                       |

## Comandos

| Comando          | Acción                                                    |
| :--------------- | :-------------------------------------------------------- |
| `pnpm dev`       | Servidor de desarrollo                                    |
| `pnpm build`     | Build de producción                                       |
| `pnpm preview`   | Previsualizar el build                                    |
| `pnpm check`     | Chequeo de tipos de Astro y TypeScript                    |
| `pnpm test`      | Pruebas unitarias (Vitest)                                |
| `pnpm email:dev` | Vista previa de los correos en `http://localhost:3000`    |
| `pnpm db:types`  | Regenerar `src/lib/database.types.ts` desde la base local |

## Documentación

- [Stack tecnológico](docs/stack.md)
- [Base de datos](docs/database.md)
- [Roadmap](docs/roadmap.md)

## Licencia

MIT
