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

## R1 · Medallas ▶

El operador genera un lote de medallas con su QR listo para fábrica, y escanear una
recién hecha muestra que todavía no está activada.

**Casos borde** (se vuelven tests antes del código):

- El slug es aleatorio, de al menos 64 bits, y dos medallas nunca comparten slug
  (choque → se reintenta).
- Un slug que no existe da 404, sin decir si se parece a uno real.
- Una medalla deshabilitada no se puede activar y lo dice.
- El QR usa corrección nivel H y la URL de producción, aunque el lote se genere en local.

1. **Tabla `medals`** (slug, estado, lote, fechas) en Drizzle, con su migración. El vínculo con la mascota (`pet_id`) llega en R2, con la tabla `pets`.
   _Listo cuando_ la migración aplica en el D1 local y las pruebas del esquema pasan.
2. **Generador de slugs** en `utils/`.
   _Listo cuando_ sus pruebas de largo, alfabeto y aleatoriedad pasan.
3. **Script `pnpm medals:create`**: N medallas de un lote → SQL para `wrangler d1
   execute` y un SVG de QR por medalla.
   _Listo cuando_ Mauro genera un lote local y el celular lee en un QR impreso la URL
   `https://kodal.pet/m/<slug>`.
4. **Pantalla `/m/[slug]`** con los estados "no existe", "sin activar" y "deshabilitada".
   _Listo cuando_ la pantalla abre en el celular por la red local con cada estado. Que el
   QR escaneado abra la pantalla en `kodal.pet` se verifica en R5, con el dominio arriba.

## R2 · Activación

El dueño escanea una medalla sin activar, entra con un código por correo, carga a su
mascota y un contacto (foto opcional). La medalla queda vinculada a la mascota
(`medals.pet_id`) y el dueño, con cuenta, es el único que la administra.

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
