# Kodal — Historial

> Qué se hizo en cada rebanada y por qué. Lo nuevo va arriba. No se lee entero: se
> busca cuando hace falta el porqué de algo. Lo que sigue está en [ROADMAP](./ROADMAP.md).

## Formato de cada entrada

```md
## R<n> · <Nombre> — <AAAA-MM-DD>

Branch `feat/<rebanada>` · PR <link>

**Qué quedó:** <qué puede hacer alguien ahora, en una o dos líneas>.

**Decisiones**

- <Qué se decidió>, porque <por qué>. Descartado: <alternativa> (<por qué no>).

**Diseño elegido:** <alternativa y por qué>. (Solo si hubo pantalla nueva.)

**Atajos:** <límite> → <cuándo cambiarlo>. (También comentados como `// shortcut:`.)

**Pendiente:** <lo que quedó afuera a propósito; si se va a hacer, está en el ROADMAP>.
```

---

## R1 · Medallas — 2026-12-13

Branch `feat/medallas` · PR https://github.com/mauroviveros/kodal/pull/2

**Qué quedó:** el operador genera un lote con `pnpm medals:create <LOTE> <N>`: un `INSERT`
para D1 y un QR en SVG por medalla, con corrección H y la URL de producción. Abrir
`/m/<slug>` muestra si la medalla no existe, está sin activar, está deshabilitada o ya
tiene dueño.

**Decisiones**

- La medalla es solo el objeto físico (slug, estado, lote, fechas) y llega a su dueño por
  la mascota (`medals.pet_id`, R2), porque una medalla perdida se reemplaza y la mascota
  conserva su identidad. Descartado: `pets.medal_id` (al reemplazar hay que tocar dos
  lugares y se pierde el vínculo anterior) y una tabla intermedia (historial que el MVP no
  necesita).
- Familiares y encargados son contactos sin cuenta; solo el dueño que activa administra,
  porque es lo más simple para el MVP. Co-administradores con `pet_owners`, en R4.
  Descartado: familiares con cuenta (más permisos que controlar).
- `legacy_code` y `alias` de v2 quedan afuera: el código impreso vuelve con la migración de
  medallas de v1 (Estacionado) y el alias no está en el producto.
- `created_at` en todas las tablas y `updated_at` donde el dato se edita, para auditar y
  ordenar. D1 no tiene triggers que los muevan: los setea el código.
- Slug de 13 caracteres de un alfabeto de 31 sin ambiguos (~64,4 bits), con
  `crypto.getRandomValues` y descarte de bytes ≥ 248 para que no haya sesgo. v2 usaba 8
  caracteres (~40 bits) con módulo directo, que sesgaba. Dentro de un lote los choques se
  reintentan; con un lote anterior, la clave primaria hace fallar el `INSERT` entero y el
  lote se regenera.
- `/m/[slug]` responde igual (404, mismo texto) a un slug inexistente y a uno mal formado,
  valida el formato antes de la base y lee solo `status`, para no dar pistas de slugs
  reales. Con `noindex` y `no-store`, porque el estado cambia al activar o deshabilitar.
- Una medalla activa muestra "ya tiene dueño" hasta R3. Descartado: mostrar la mascota
  (todavía no hay control de visibilidad) y un 404 (parecería una medalla falsa).
- El log de errores de la página registra solo la causa de D1, porque el error de Drizzle
  trae la consulta con el slug.
- QR con `uqr`, como decide ARQUITECTURA. Descartado: `qrcode` (lo usé primero sin revisar
  ARQUITECTURA; suma dependencia y tipos).
- Rate limit de `/m/*` con una regla en el dashboard de Cloudflare, sin código. Descartado:
  binding en `wrangler.jsonc` (código nuevo para lo mismo).
- Convención de nombres en AGENTS.md: `snake_case` en la base, `camelCase` en TypeScript,
  `kebab-case` en URLs y archivos.

**Diseño elegido:** la página usa los tokens de "Plaza cálida" con el armado mínimo de la
home: título y un mensaje por estado. `DESIGN.md` y la auditoría de diseño, después.

**Atajos:**

- La lectura pública se prueba con una base falsa → pasar a D1 local con
  `vitest-pool-workers` antes de las pruebas de permisos de R2 (hoy pide Vitest 4).
- El estado de la medalla lo valida el tipo, sin `CHECK` en D1 → agregarlo si una escritura
  externa puede romperlo.
- `updated_at` lo setea el código que cambia la fila → revisar en cada escritura nueva.

**Pendiente:**

- Regla de rate limit en Cloudflare y un QR impreso que abra la página en `kodal.pet`: R5.
- `DESIGN.md` y la auditoría de diseño de `/m/[slug]` (`/impeccable critique` y `audit`).
- Probar desde el celular, por la red local, los cuatro estados de la página.
- Layout compartido cuando haya una segunda página real.

---

## F0 · Fundaciones — 2026-12-11

Branch `v3/kickoff` · PR https://github.com/mauroviveros/kodal/pull/1

**Qué quedó:** app Astro 7 en Cloudflare Workers con D1 local y Drizzle (sin tablas),
Tailwind v4 con Starwind UI y los tokens del estilo elegido, Biome, `astro check`, Vitest,
CI en GitHub Actions (tipos, lint, formato, tokens de color, pruebas, build y migraciones al
día), `main` protegida, PRODUCT, ARQUITECTURA, ROADMAP, AGENTS.md y README.

**Decisiones**

- Astro con TypeScript, porque es lo que Mauro lee con soltura. Descartado: Angular
  (sumaría un segundo framework).
- Starwind UI sin React, porque Kodal es casi todo HTML estático y formularios: la
  página pública no manda JS y los formularios andan con Astro Actions aunque falle el
  JS. Descartado: shadcn con islas de React (un diálogo ya obliga a bajar React entero).
  Si una pantalla futura lo pide, se suma una isla de React en ese momento.
- Todo en Cloudflare (Workers, D1, R2), porque deja todo en TypeScript (esquema,
  consultas, login y permisos) y Mauro quiere aprenderlo. Descartado: Supabase +
  Workers (la lógica vivía en plpgsql y RLS, que Mauro lee con menos soltura) y Supabase
  con Vercel (además, uso comercial solo con Vercel Pro).
- Biome para lint y formato (incluidos los templates `.astro`), porque es una sola
  herramienta, rápida, y detecta casi todo lo de accesibilidad en templates. Descartado:
  ESLint + Prettier (diez paquetes y lento en el editor) y oxlint (no revisa templates
  de Astro). Lo que Biome no ve (labels de inputs, botones vacíos) lo cubren axe en
  Playwright y la auditoría de impeccable.
- Estilo "F · Plaza cálida" (canvas: https://claude.ai/artifact/7SWCQSZ6KpX4umgkJZWbo3),
  porque toma la identidad de v1 (terracota, crema, patrón de huellas, avatar con aro)
  con la forma amable de "B · Plaza": Nunito, tarjetas muy redondeadas y botones
  píldora, con el contacto como lo más grande de la pantalla. Mobile first con un
  escritorio de dos columnas que se apilan. Descartadas: A, C, D (sin la identidad de
  v1), E y G (v1 casi literal) y H (colores del isotipo, más infantil). El modo oscuro
  estilo G queda como idea. Tokens en `src/styles/starwind.css`; Nunito por la Fonts
  API.
- `main` protegida con el ruleset "main protegida", igual al de agenditas: PR solo con
  squash, commits firmados, historial lineal, conversaciones resueltas, check `checks` en
  verde y sin bypass. Reemplaza la protección clásica de ramas.
- Sin licencia: el código es público para consulta, con todos los derechos reservados,
  porque Kodal es un producto que se vende. Descartado: MIT (la de v1 y v2), que permitiría
  reusarlo en un producto competidor.
- Drizzle como ORM, porque en D1 es la forma habitual y Better Auth tiene adaptador.
- Cuentas con Better Auth y código por correo, en vez de un código por medalla, porque
  los tokens y sesiones propios de v2 fueron la fuente de sus bugs de seguridad.
- Resend para el correo, porque Cloudflare Email Service sigue en beta y exige el plan
  pago. Cómo se arman las plantillas se decide en R2.
- MVP = R1 a R3 (crear medallas, activar, perfil público).
- Los comentarios del código van siempre en español, porque así los pidió Mauro. Los
  nombres del código, los commits y el título de los PR siguen en inglés.
- Se acepta que quien tiene una medalla sin activar pueda reclamarla, con reasignación
  manual del operador. Descartado por ahora: PIN en la caja (estacionado).
- Revisión de `ecc:architect` incorporada a ARQUITECTURA: reclamo atómico sin
  transacciones, límite de intentos en la base, validación de fotos en el servidor,
  Worker de staging aparte y sin registro de escaneos en el MVP.

**Atajos:** D1 sin `database_id` → Wrangler la crea en el primer deploy (R5). `Button` de
Starwind con esquinas `rounded-md` → pasa a píldora con la primera pantalla (R1).

**Pendiente:** modo oscuro (estilo G del canvas), `DESIGN.md` con `/impeccable init` en
R1, `@cloudflare/vitest-pool-workers` con la primera prueba contra D1 (R1), TypeScript 7 y
tailwind-variants 4 cuando los soporten `@astrojs/check` y Starwind.

## Reinicio v3 — 2026-12-10

Tag `legacy-v2` (ae8022d) con el estado anterior.

**Por qué:** v2 (Astro + Supabase en Vercel) tenía la base adelante del frontend con
12 funciones plpgsql y un circuito de acceso propio (tokens, sesiones, dueño por correo)
que acumuló huecos de seguridad. Se rehace con un stack que Mauro lee entero y con el
método de rebanadas.

**Cómo:** un commit borra todo el árbol de v2 y v3 se genera desde cero. Nada se
conserva en el árbol; lo que sirva se trae del historial cuando una rebanada lo
necesite (`git show legacy-v2:<ruta>` o `legacy-v1:<ruta>`).

**Candidatos a traer de `legacy-v2`:** `src/utils/` (teléfono, fechas, texto, crypto,
con sus pruebas), `src/emails/` (React Email, si se elige en R2),
`src/constants/pets.ts` y `site.ts`, la config de ESLint y Prettier, y las ideas de seguridad (slug impredecible, IP como hash,
foto sin EXIF, visibilidad de contacto por decisión del dueño). No sirven: el esquema,
las RPC y las pruebas pgTAP de Supabase, ni `utils/image.ts` (usa `sharp`, que no corre
en Workers).
