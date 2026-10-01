# Roadmap — Kodal v2

Estado al 30 de septiembre de 2026. La base de datos va adelante del frontend: edición, modo perdido, enlace mágico y administración de lotes ya tienen su RPC probada con pgTAP (ver [database.md](database.md)), pero todavía no tienen pantalla.

## Hecho

- **Base de datos:** esquema completo (lotes, medallas, mascotas, contactos, tokens, sesiones, escaneos e historial de estados), RLS con grants explícitos, 12 funciones RPC, bucket `pet-avatars`, seed y pruebas pgTAP.
- **Página pública `/m/[slug]`:** todos los estados (no encontrada, no disponible, sin mascota, deshabilitada, activa y perdida), diálogo de mascota perdida, registro de escaneos con IP hasheada y filtro de bots, metadatos SEO y `noindex`.
- **Activación:** correo → código → perfil, foto recortada a WebP y sin EXIF, sesión en cookie.
- **Base técnica:** entorno tipado, correo por Mailpit (local) y Resend (producción), Vitest, ESLint, Prettier y arquitectura por feature.

## Antes de la fase 1

Deuda del código actual que conviene resolver antes de construir encima.

- [x] **Seguridad: sesiones después de la activación (prioridad alta).** `activate_medal` revoca solo la sesión que activa: un código de activación pedido antes por otra persona sigue sirviendo después y abre una sesión sobre la medalla ya activa. `update_profile` y `set_lost_mode` solo piden una sesión válida, así que con la edición de la fase 1 esa persona podría editar el perfil o marcar la mascota como perdida. Migración: al activar, invalidar los códigos sin usar y revocar las sesiones abiertas de la medalla; y en `update_profile` y `set_lost_mode`, exigir que el correo de la sesión sea el del contacto principal. Con pruebas pgTAP del caso.
- [ ] **Correos con React Email:** convertir el correo del código (`features/activation/email.ts`, hoy un string con estilos inline) en componentes, con `render()` para obtener `html` y `text` y mantener la interfaz `Mailer` (Resend y SMTP). Separar un `EmailLayout` común y hacer que el propósito (activar o editar) sea una prop, para que la edición no copie la plantilla. Opcional: script `email:dev` para la vista previa.
- [x] **Fotos de celular en Vercel:** las funciones rechazan cuerpos de más de 4,5 MB y el formulario acepta 5 MB, así que una foto común falla con un 413 genérico. Achicar la imagen en el navegador antes de enviarla (canvas a ~1600 px) y bajar el límite del servidor a 4 MB.
- [x] **Teléfono en formato internacional:** `toWhatsAppHref` solo quita lo que no es dígito, así que "11 1234-5678" genera un `wa.me` inválido. Normalizar al cargar con `libphonenumber-js` (Argentina por defecto) y guardarlo así.
- [ ] **Anti-abuso del código (adelantado de la fase 2):** el límite es de 5 códigos por hora por medalla y cada código invalida el anterior, así que cualquiera que escanee puede dejar al dueño sin poder editar. Sumar límite por IP (`ip_hash` ya se guarda) y Turnstile.
- [x] **Enums desde la base:** especie, sexo, relación y estado están como listas literales en `features/activation/schema.ts`, `features/medal/schema.ts`, `EditContext` (`access.ts`) y `pets.ts`. Usar `Constants.public.Enums` de `database.types.ts`.
- [x] **`activationSchema` → `profileSchema`:** la edición valida los mismos campos; renombrarlo para reutilizarlo en vez de copiarlo.
- [x] **`site` en `astro.config.mjs`:** sin él, la URL canónica y la de la imagen OG usan el dominio del pedido (en las vistas previas de Vercel apuntan a `*.vercel.app`). Definir `site: 'https://kodal.pet'`.

## Fase 1 — Cerrar el circuito del dueño

Sin esto, quien activa una medalla no puede volver a tocarla.

- [ ] **Edición (`/m/[slug]/editar`):** código al correo del contacto principal, verificación y formulario que guarda con `update_profile`. Reutilizar `PetSection` y `ContactSection`. Hoy el botón "Editar perfil" lleva a un 404.
- [ ] **Modo perdido:** activar y desactivar con mensaje (`set_lost_mode`).
- [ ] **Reemplazar la foto** en la edición y borrar la anterior del bucket. Ojo: `toPetPayload` siempre manda `avatar_path` (null si no hay foto nueva) y `update_profile` pisa toda clave presente; en la edición hay que omitirla si la foto no cambia.
- [ ] **Cerrar la sesión** después de activar o editar (`clearSessionCookie` no se usa).
- [ ] **Enlace mágico** (`consume_edit_link`). Opcional: el código ya alcanza.

## Fase 2 — Lanzamiento

Lo mínimo para vender medallas.

- [ ] **Legal (`/legal`):** términos y política de privacidad (Ley 25.326). El formulario de activación ya enlaza ahí.
- [ ] **Soporte (`/soporte`):** aunque sea un `mailto:` o un enlace a WhatsApp. `MedalState` ya enlaza ahí.
- [ ] **Landing:** hoy `index.astro` es un placeholder.
- [ ] **Operación de lotes:** crear el lote (`create_batch`), generar los QR en SVG con corrección nivel H para fábrica y liberar las medallas a `manufactured`. Al principio alcanza con un script y Supabase Studio.
- [ ] **Producción:** Vercel Pro, proyecto Supabase Pro, migraciones aplicadas, dominio verificado en Resend (SPF y DKIM) y variables de entorno. Las funciones de Vercel en la misma región que Supabase (por ejemplo `gru1` con `sa-east-1`): cada página hace al menos una llamada RPC.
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
- [ ] Corregir el comentario de `storage_avatars.sql`: dice `{pet_id}/…` y la ruta real es `{slug}/…`.
- [ ] `updated_at` del perfil público: sumar `contacts.updated_at` (importa para versionar las imágenes OG).
- [ ] Pruebas pgTAP independientes del estado de la base local: hoy corren sobre los datos actuales y cualquier prueba manual (activar `nuevo0001`, pedir códigos) las rompe. Un script que haga `db:reset` antes, o que cada prueba prepare sus propios datos.
- [ ] Limpieza de dependencias: quitar `@supabase/ssr`, `@eslint/js` y `globals` (no se usan), pasar `shadcn` a `devDependencies` y quitar `allowScripts` de `package.json` (lo cubre `allowBuilds` en `pnpm-workspace.yaml`).
- [ ] Modo oscuro que siga los cambios del sistema con la página abierta (hoy el script de `Layout.astro` decide solo al cargar).
- [ ] **Migración de v1:** hay medallas vendidas, así que hay que traerlas (`legacy_code`) para que sus QR sigan funcionando. Se evalúa más adelante: alcance, estrategia y si entra antes del lanzamiento.

## Fase 4 — Futuro

Cuenta de usuario vinculada a las medallas, suscripción con Mercado Pago, agenda, recordatorios e historia médica. Detalle en [stack.md](stack.md); el esquema ya reserva `user_id`.

## Decisiones

- **Hosting:** Vercel Pro (ver [stack.md](stack.md)).
- **Medallas de v1:** hay medallas vendidas. La migración queda en la fase 3 para evaluarla más adelante.
- **Fecha de lanzamiento:** no hay. Las fases se ordenan por dependencia, no por calendario.
