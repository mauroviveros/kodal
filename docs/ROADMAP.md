# Kodal — Roadmap

> Qué se hace ahora y qué sigue. Lo terminado y sus decisiones están en
> [HISTORIAL](./HISTORIAL.md). Estados: ▶ en curso · ⏸ estacionado · sin marca =
> pendiente. Objetivo: menos de 200 líneas.

## Cómo se lee

- **Rebanada** = una funcionalidad de punta a punta con datos reales. Una branch
  `feat/<rebanada>`.
- **Bloques de una sola cosa** (una tabla, un endpoint, una pantalla), en orden: primero
  los datos, después cada pantalla. Cada bloque cierra con un _Listo cuando_ verificable
  y una parada donde Mauro lo prueba.
- Al cerrar una rebanada se pasa al HISTORIAL y se borra de acá, en el mismo cambio.

## Por qué este orden

Nada existe hasta que alguien lo carga:

1. El operador crea las medallas (R1).
2. El dueño activa una y carga a su mascota (R2).
3. Quien la encuentra escanea y contacta (R3).

R1 a R3 son el MVP: **activar y que lo encuentren**.

---

## R2 · Activación

El dueño escanea una medalla sin activar, entra con un código por correo, carga a su
mascota y un contacto (foto opcional). La medalla queda vinculada a la mascota
(`medals.pet_id`) y el dueño, con cuenta, es el único que la administra.

**Antes del primer bloque:** decidir si se baja a Vitest 4 para usar
`vitest-pool-workers`, porque las pruebas de permisos van contra un D1 local (atajo de R1
en el HISTORIAL).

**Casos borde** (se vuelven tests antes del código):

- Una medalla deshabilitada o ya activa no se puede reclamar, y la pantalla lo dice.
- Si dos personas reclaman la misma medalla a la vez, gana una sola: el `UPDATE … WHERE
  status = 'unclaimed'` cambia una fila y la otra recibe "ya tiene dueño".
- Otro usuario no puede leer ni cambiar la mascota, el contacto ni la medalla ajena.
- El código por correo vence, tiene límite de intentos y no revela si el correo existe.
- Cada canal de contacto arranca oculto, y la activación no termina sin al menos un
  canal visible.
- La foto se valida en el servidor: WebP por sus primeros bytes y tamaño máximo.

1. **Tablas de Better Auth**, generadas con `better-auth generate` y migradas por Drizzle.
   Parada de seguridad antes. _Listo cuando_ la migración aplica en el D1 local.
2. **Entrada con código por correo** en `/api/auth/*`, enviado con Resend. Parada de
   seguridad antes (claves en `.dev.vars` y `wrangler secret`). _Listo cuando_ Mauro
   recibe el código y entra en local.
3. **Tablas `pets` y `contacts`**, y `medals.pet_id`, con sus funciones de permisos.
   _Listo cuando_ las pruebas de permisos pasan contra el D1 local.
4. **Reclamar la medalla**: mascota, contacto y vínculo en un `db.batch()`. _Listo
   cuando_ pasan las pruebas de estados y de dos reclamos a la vez.
5. **Pantalla de entrada** (correo y código), desde `/m/[slug]` sin activar. _Listo
   cuando_ el recorrido abre desde el celular por la red local.
6. **Pantalla de activación** (mascota y contacto). _Listo cuando_ Mauro activa una
   medalla de un lote local y `/m/[slug]` pasa a decir "ya tiene dueño".
7. **Foto opcional** en R2. _Listo cuando_ una foto recortada en el navegador queda en R2
   y un archivo que no es WebP se rechaza.

## R3 · Perfil público

Quien escanea una medalla activa ve a la mascota y contacta a la familia (llamada,
WhatsApp o correo) solo por los canales que el dueño hizo visibles.

## R4 · Panel del dueño

Editar mascota y contactos, reemplazar la foto y marcar a la mascota como perdida con
un mensaje.

## R5 · Lanzamiento

Legal (Ley 25.326), soporte, landing, staging y producción en `kodal.pet`, e2e del
circuito de activación. Un QR impreso de un lote abre `/m/[slug]` en producción, y la
regla de rate limit de Cloudflare sobre `/m/*` está creada.

## ⏸ Estacionado

- **PIN dentro de la caja:** para probar posesión al activar. Por ahora se acepta que
  quien tiene la medalla sin activar puede reclamarla; el operador reasigna a mano.
- **Medallas de v1:** sus QR tienen que seguir andando. Espera a después del MVP.
- **Registro de escaneos y aviso al dueño:** costo de escrituras en D1 y filtro de bots.
- **Panel de operador:** al principio alcanza con scripts y `wrangler d1`.
- **Cuenta con suscripción, agenda e historia médica:** después del lanzamiento.
