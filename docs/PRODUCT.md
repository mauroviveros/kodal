# Kodal — Producto

> Una página. Decide sobre usuarios, voz y textos.

## Para quién

| Perfil           | Qué quiere lograr                                                                        | Dónde lo usa                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Quien encuentra  | Avisarle a la familia en segundos, sin instalar ni registrar nada                        | Celular en la calle, a veces sosteniendo a un perro asustado, con poca señal |
| Dueño o dueña    | Activar la medalla una vez, mantener los datos al día y marcar a la mascota como perdida | Celular, recién abierta la caja; después, de vez en cuando                   |
| Operador (Mauro) | Crear medallas para fábrica y resolver reclamos                                          | Escritorio                                                                   |

## Propósito

Que una mascota perdida vuelva a casa: una medalla con QR lleva a quien la encuentra al
perfil de la mascota y al contacto de la familia, sin app y sin batería.

## Principios

1. **Quien encuentra no se registra.** Escanea, ve y contacta en un toque. Cualquier
   paso extra en esa pantalla se justifica o se va.
2. **Se muestra solo lo que el dueño eligió mostrar.** Cada canal de contacto es visible
   por decisión explícita; nunca se publica algo por defecto.
3. **Datos personales mínimos** (Ley 25.326): IP solo como hash, fotos sin EXIF, nada que
   no se use.
4. **Nada existe hasta que alguien lo carga:** primero la medalla, después el dueño que
   la activa, después quien la escanea.
5. **Móvil primero, con mala señal:** la página pública pesa poco y funciona sin
   JavaScript.

## Voz

Español rioplatense (`es-AR`), voseo, cálido y directo. Frases cortas; en una urgencia
nadie lee párrafos.

| Sí                                  | No                                        |
| ----------------------------------- | ----------------------------------------- |
| "Escaneá la medalla"                | "Escanee la medalla"                      |
| "Encontré a Toby"                   | "Se ha encontrado a la mascota"           |
| "Te mandamos un código a tu correo" | "Se ha enviado un código de verificación" |
| "Siempre vuelven a casa"            | "Solución integral de identificación"     |

## Accesibilidad

WCAG 2.2 AA. Uso real: a pleno sol, con una mano y con apuro. Contraste alto, botones
de contacto grandes (al menos 44 × 44 px) y el teléfono como enlace `tel:` y WhatsApp.
