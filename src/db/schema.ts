import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Tablas de D1 en Drizzle.

// El slug es la clave: dentro de un lote el generador reintenta los repetidos; un choque con
// un lote anterior hace fallar el INSERT entero, y ese lote se regenera.
// La medalla llega a su mascota por `medals.pet_id` (R2), no por un dueño acá.
// shortcut: el estado lo valida el tipo, D1 no tiene CHECK; agregarlo si una escritura externa puede romperlo.
// shortcut: updated_at no lo mueve un trigger en D1; lo setea el código que cambia la fila.
export const medals = sqliteTable('medals', {
  slug: text('slug').primaryKey(),
  status: text('status', { enum: ['unclaimed', 'active', 'disabled'] })
    .notNull()
    .default('unclaimed'),
  batch: text('batch').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
