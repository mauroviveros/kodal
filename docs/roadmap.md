# Roadmap — Kodal v2

Estado al 30 de septiembre de 2026. La base de datos va adelante del frontend: edición, modo perdido, enlace mágico y administración de lotes ya tienen su RPC probada con pgTAP (ver [database.md](database.md)), pero todavía no tienen pantalla.

## Hecho

- **Base de datos:** esquema completo (lotes, medallas, mascotas, contactos, tokens, sesiones, escaneos e historial de estados), RLS con grants explícitos, 12 funciones RPC, bucket `pet-avatars`, seed y pruebas pgTAP.
- **Página pública `/m/[slug]`:** todos los estados (no encontrada, no disponible, sin mascota, deshabilitada, activa y perdida), diálogo de mascota perdida, registro de escaneos con IP hasheada y filtro de bots, metadatos SEO y `noindex`.
- **Activación:** correo → código → perfil, foto recortada a WebP y sin EXIF, sesión en cookie.
- **Base técnica:** entorno tipado, correo por Mailpit (local) y Resend (producción), Vitest, ESLint, Prettier y arquitectura por feature.

## Fase 1 — Cerrar el circuito del dueño

Sin esto, quien activa una medalla no puede volver a tocarla.

- [ ] **Edición (`/m/[slug]/editar`):** código al correo del contacto principal, verificación y formulario que guarda con `update_profile`. Reutilizar `PetSection` y `ContactSection`. Hoy el botón "Editar perfil" lleva a un 404.
- [ ] **Modo perdido:** activar y desactivar con mensaje (`set_lost_mode`).
- [ ] **Reemplazar la foto** en la edición y borrar la anterior del bucket.
- [ ] **Cerrar la sesión** después de activar o editar (`clearSessionCookie` no se usa).
- [ ] **Enlace mágico** (`consume_edit_link`). Opcional: el código ya alcanza.

## Fase 2 — Lanzamiento

Lo mínimo para vender medallas.

- [ ] **Legal (`/legal`):** términos y política de privacidad (Ley 25.326). El formulario de activación ya enlaza ahí.
- [ ] **Soporte (`/soporte`):** aunque sea un `mailto:` o un enlace a WhatsApp. `MedalState` ya enlaza ahí.
- [ ] **Landing:** hoy `index.astro` es un placeholder.
- [ ] **Operación de lotes:** crear el lote (`create_batch`), generar los QR en SVG con corrección nivel H para fábrica y liberar las medallas a `manufactured`. Al principio alcanza con un script y Supabase Studio.
- [ ] **Anti-abuso:** Turnstile al pedir el código. Las variables están en el README pero no implementadas; el límite de 5 por hora ya existe en la base.
- [ ] **Producción:** Vercel Pro, proyecto Supabase Pro, migraciones aplicadas, dominio verificado en Resend (SPF y DKIM) y variables de entorno.
- [ ] **CI:** GitHub Actions con `check`, `lint`, `format:check`, `test`, `build` y `db:test`.
- [ ] **E2E:** flujo de activación con Playwright.
- [ ] **Observabilidad:** Sentry y analítica sin cookies (Plausible o PostHog).

## Fase 3 — Después del lanzamiento

- [ ] Purga con `pg_cron` de tokens y sesiones vencidos y de escaneos antiguos.
- [ ] Imágenes OG por mascota (Satori y resvg), sobre todo para el modo perdido.
- [ ] Panel de administración: lotes, búsqueda de medallas, cambio de estado y `reset_medal`.
- [ ] Ubicación compartida por quien escanea (`record_scan` ya la acepta) y aviso al dueño.
- [ ] Pulidos de layouts y componentes: `Brand`, `Badge` de shadcn, `Cache-Control` en middleware, animación de entrada como clase, colores de `PetBackground` con tokens.
- [ ] PIN físico dentro de la caja para probar posesión al activar.
- [ ] **Migración de v1:** hay medallas vendidas, así que hay que traerlas (`legacy_code`) para que sus QR sigan funcionando. Se evalúa más adelante: alcance, estrategia y si entra antes del lanzamiento.

## Fase 4 — Futuro

Cuenta de usuario vinculada a las medallas, suscripción con Mercado Pago, agenda, recordatorios e historia médica. Detalle en [stack.md](stack.md); el esquema ya reserva `user_id`.

## Decisiones

- **Hosting:** Vercel Pro (ver [stack.md](stack.md)).
- **Medallas de v1:** hay medallas vendidas. La migración queda en la fase 3 para evaluarla más adelante.
- **Fecha de lanzamiento:** no hay. Las fases se ordenan por dependencia, no por calendario.
