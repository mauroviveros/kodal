# Stack tecnológico — Kodal v2 (etapa MVP)

Decisiones de stack para esta etapa. Se revisa cuando se sume el área de cuenta con suscripción.

## Stack elegido

| Capa     | Elección                                                                        |
| -------- | ------------------------------------------------------------------------------- |
| Frontend | Astro con islas de React, Tailwind v4 y shadcn                                  |
| Backend  | Supabase completo (Postgres, Auth, Storage, RLS)                                |
| Hosting  | Vercel, o Cloudflare si se quiere ahorrar _(pendiente de decidir)_              |
| ORM      | Drizzle (opcional) o `supabase-js` con tipos generados _(pendiente de decidir)_ |
| Correo   | Resend                                                                          |

## Decisiones abiertas

- **Hosting:** Vercel es lo más directo y ya se conoce de v1, pero el plan Hobby no permite uso comercial (hay que pasar a Pro). Cloudflare tiene tier gratis apto para comercio, pero requiere más ajuste con workerd y con la generación de imágenes OG.
- **ORM:** `supabase-js` con `supabase gen types` alcanza para el MVP. Drizzle suma migraciones versionadas en git y reduce el lock-in con Supabase.

## Notas de diseño

- **Magic link de edición (MVP, sin cuenta):** tabla propia de tokens de un solo uso: hash del token, vencimiento de 15 minutos y `used_at` marcado de forma atómica. Respuesta idéntica exista o no el correo. Alternativa con código de 6 dígitos.
- **Cuenta futura:** `medals.user_id` opcional, enlazado a Supabase Auth cuando llegue la suscripción. El magic link queda como acceso rápido sin cuenta.
- **Autorización:** RLS en Postgres como segunda barrera, importante para la futura historia médica.
- **Imágenes OG por mascota (opcional):** endpoint con Satori y resvg, cacheado y versionado por `updated_at`. Solo nombre, foto y especie; nunca datos de contacto. Útil sobre todo en modo perdido.

## Complementos a considerar

- **Anti-abuso:** Cloudflare Turnstile y rate limiting al pedir enlaces de edición.
- **Animaciones:** GSAP con ScrollTrigger para la landing.
- **Validación:** Zod y Astro Actions.
- **QR:** generación en SVG del lado del servidor, con corrección de errores nivel H (medalla de Ø30 mm).
- **Imágenes:** redimensionar avatares y eliminar el EXIF (puede incluir GPS).
- **Calidad y observabilidad:** Vitest, Playwright, Sentry y analítica sin cookies (Plausible o PostHog).
- **Costos:** el plan gratuito de Supabase pausa proyectos inactivos; usar Pro en producción.
- **Legal:** Ley 25.326 de protección de datos personales, más relevante al sumar historia médica.

## Futuro (no implementar ahora, pero condiciona el stack)

Cuenta de usuario vinculada a las medallas con suscripción: organizador de mascotas, agenda, recordatorios e historia médica.

- **Pagos:** Mercado Pago (suscripciones) para Argentina; Paddle o Lemon Squeezy si se vende afuera.
- **Recordatorios:** `pg_cron` o cron del hosting, con Resend, Web Push (PWA) o WhatsApp Business.
- **Frontend del área de cuenta:** puede seguir en Astro o separarse (por ejemplo `app.kodal.pet` con TanStack Start o una PWA). El backend no cambia.
