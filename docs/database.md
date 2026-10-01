# Base de datos — Kodal v2

Postgres en Supabase. Esquema en `supabase/migrations/`, datos de desarrollo en `supabase/seed.sql`, pruebas en `supabase/tests/database/`. Los tipos de TypeScript se generan en `src/lib/database.types.ts` (`pnpm db:types`, no se editan a mano).

## Comandos

| Comando               | Acción                                                                          |
| :-------------------- | :------------------------------------------------------------------------------ |
| `pnpm supabase start` | Levanta Supabase local (requiere Docker)                                        |
| `pnpm db:reset`       | Reaplica migraciones y seed                                                     |
| `pnpm db:test`        | Corre las pruebas pgTAP (RLS, perfil público, circuito de activación y edición) |
| `pnpm db:types`       | Regenera `src/lib/database.types.ts`                                            |

## Identificadores de una medalla

| Campo   | Qué es                                                                                                                           |
| :------ | :------------------------------------------------------------------------------------------------------------------------------- |
| `id`    | UUID interno. Nunca es público                                                                                                   |
| `slug`  | 8 caracteres, autogenerado, impredecible e inmutable. Es lo que va grabado en el QR (`/m/<slug>`)                                |
| `alias` | Opcional. Lo define solo el admin y **solo redirige** a `/m/<slug>`. No puede ser una palabra reservada ni coincidir con un slug |
| `code`  | Código legible del lote (`KD-2609-0031`). Uso interno y del admin                                                                |

## Modelo

- `batches`: lotes de fabricación.
- `medals`: la medalla física. `pet_id` es opcional, así que una medalla se puede reemplazar sin perder la mascota.
- `pets`: independientes de la medalla. `user_id` queda reservado para la cuenta futura.
- `contacts`: 1..n por mascota, con `is_primary`. El correo del contacto principal es la llave de las ediciones. Toggles `show_phone`, `show_email` y `show_zone`; al menos un canal (teléfono o correo) debe ser visible.
- `edit_tokens`: enlaces y códigos de un solo uso, guardados solo como hash.
- `edit_sessions`: sesión corta que se abre al consumir un enlace o código.
- `scans`: escaneos. IP como hash, ubicación solo si quien escanea la comparte.
- `medal_status_history`: auditoría de estados. La llena un trigger; el actor y el motivo llegan por `set_config('kodal.actor' | 'kodal.reason', ..., true)`.

Estados de la medalla: `created` → `manufactured` → `active` ⇄ `lost`, y `disabled`.

## Seguridad (RLS)

- `anon` y `authenticated` no tienen acceso directo a las tablas, salvo los administradores: rol `admin` en `app_metadata` del JWT (`public.is_admin()`).
- `edit_tokens` y `edit_sessions` no tienen políticas: solo las tocan el service role y las funciones `SECURITY DEFINER`.
- Supabase concede `EXECUTE` a `anon` y `authenticated` por defecto en funciones nuevas. Las migraciones lo revocan y otorgan solo lo necesario. **Toda función nueva debe repetir el patrón** (revoke + grant explícito) y tener `set search_path = ''`.
- **Activar cierra todos los demás accesos:** `activate_medal` revoca todas las sesiones abiertas de la medalla y marca como usados todos sus códigos pendientes, igual que `reset_medal`. Un código pedido por otra persona antes de la activación no sirve después.
- **Sobre una medalla con mascota, solo actúa el dueño:** `update_profile`, `set_lost_mode` y `get_edit_context` pasan por `require_owner_session`, que exige que el correo de la sesión sea el del contacto principal (si no, `invalid_session`; `get_edit_context` devuelve `null`). Toda función nueva que lea o cambie una medalla activa debe usarla en lugar de `require_edit_session`.
- Cuando llegue la cuenta de usuario se suman políticas `user_id = (select auth.uid())` sobre `pets`, `medals` y `contacts`.

## Funciones (RPC)

| Función                                                   | Quién   | Qué hace                                                                                                                                                                               |
| :-------------------------------------------------------- | :------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `get_public_profile(ref)`                                 | anon    | Slug o alias. Estados: `not_found`, `redirect`, `unavailable`, `unclaimed`, `disabled`, `active`, `lost`. Respeta los toggles de visibilidad                                           |
| `record_scan(slug, ip_hash, ua, location)`                | service | Registra un escaneo de una medalla `active` o `lost`                                                                                                                                   |
| `issue_edit_token(slug, kind, hash, email, ttl, ip_hash)` | service | Emite enlace o código. Activación (`manufactured`): usa el correo tipeado. Edición (`active`/`lost`): usa el del contacto principal e ignora el tipeado. Máximo 5 por hora por medalla |
| `consume_edit_link(token_hash, session_hash, ttl)`        | service | Consume el enlace (un solo uso) y abre la sesión                                                                                                                                       |
| `verify_edit_code(slug, code_hash, session_hash, ttl)`    | service | Valida el código (máximo 5 intentos) y abre la sesión                                                                                                                                  |
| `get_edit_context(session_hash)`                          | service | Datos para el formulario de edición. Solo para la sesión del dueño si la medalla tiene mascota                                                                                         |
| `activate_medal(session_hash, pet, contact)`              | service | Crea mascota y contacto y activa. El correo es siempre el verificado en la sesión. Revoca las demás sesiones y códigos de la medalla                                                   |
| `update_profile(session_hash, pet, contact)`              | service | Actualiza solo las claves presentes. El correo no se cambia acá. Solo la sesión del dueño                                                                                              |
| `set_lost_mode(session_hash, lost, message)`              | service | Alterna `active` ⇄ `lost`. Solo la sesión del dueño                                                                                                                                    |
| `create_batch(code, quantity, notes)`                     | admin   | Crea el lote y sus medallas                                                                                                                                                            |
| `admin_set_medal_status(id, status, reason)`              | admin   | Cambia el estado con motivo en el historial                                                                                                                                            |
| `reset_medal(id, reason)`                                 | admin   | Reclamo: desvincula mascota y contactos, revoca accesos y vuelve a `manufactured`                                                                                                      |

Tokens, códigos y sesiones llegan **ya hasheados** (SHA-256 desde el servidor). El servidor nunca guarda el valor en claro. Para los códigos, hashear `slug:código` evita coincidencias entre medallas.

## Circuito de activación

1. El admin crea el lote (`created`) y lo libera pasándolo a `manufactured`. Solo esas medallas se pueden activar.
2. Quien escanea escribe su correo, recibe un código y lo verifica: se abre una sesión corta.
3. Con la sesión carga mascota y contacto, y `activate_medal` deja la medalla `active`. Ese correo verificado es la llave de las ediciones futuras.
4. Si alguien ocupa una medalla ajena, el admin ejecuta `reset_medal`.

Mejora futura: PIN físico dentro de la caja para probar posesión.

## Storage

Bucket `pet-avatars`: lectura pública, sin escritura desde el cliente (sube el servidor con service role), 5 MB como máximo, `jpeg`, `png` o `webp`. Ruta `{slug de la medalla}/{uuid}.webp`: la mascota todavía no existe cuando se sube la foto, así que la carpeta es el slug. El servidor recorta a 512×512, convierte a WebP y elimina el EXIF (incluido el GPS) antes de subirla.

## Pendiente

- Purga programada (`pg_cron`) de tokens y sesiones vencidos y de escaneos antiguos.
- Migración de datos de v1 (`legacy_code`), solo si hay medallas ya vendidas.
- Cuentas, suscripciones, agenda e historia médica.
