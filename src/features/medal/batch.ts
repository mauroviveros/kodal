import { generateSlug, SLUG_ALPHABET, SLUG_LENGTH } from '../../utils/slug';

// Tope por lote: el mismo que usábamos en v2.
export const MAX_BATCH_SIZE = 500;

// Código de lote: mayúsculas, números y guiones, de 3 a 20 caracteres. Nada que rompa el SQL.
const BATCH_CODE_PATTERN = /^[A-Z0-9-]{3,20}$/;

// Un slug es exactamente lo que genera `generateSlug`: el largo y el alfabeto.
const SLUG_PATTERN = new RegExp(`^[${SLUG_ALPHABET}]{${SLUG_LENGTH}}$`);

// Tantos intentos por slug antes de rendirse: con 64 bits un choque es casi imposible,
// así que llegar acá significa que el generador está roto.
const MAX_ATTEMPTS_PER_SLUG = 10;

// Dominio de producción: el QR apunta acá aunque el lote se genere en local.
const PUBLIC_ORIGIN = 'https://kodal.pet';

// Corrección H: el QR se sigue leyendo con hasta un 30 % dañado (rayón, polvo, sticker despegado).
export const QR_OPTIONS = { errorCorrectionLevel: 'H', margin: 2 } as const;

export interface BatchInput {
  batch: string;
  count: number;
}

export function parseBatchInput(batchCode: string, countText: string): BatchInput {
  if (!BATCH_CODE_PATTERN.test(batchCode)) {
    throw new Error('El código de lote usa mayúsculas, números y guiones (de 3 a 20 caracteres).');
  }
  const count = Number(countText);
  if (!Number.isInteger(count) || count < 1 || count > MAX_BATCH_SIZE) {
    throw new Error(`La cantidad tiene que ser un número entero entre 1 y ${MAX_BATCH_SIZE}.`);
  }
  return { batch: batchCode, count };
}

// Reintenta los slugs repetidos dentro del mismo lote. Los choques con medallas de lotes
// anteriores los corta la clave primaria de la base al insertar.
export function generateUniqueSlugs(
  count: number,
  generate: () => string = generateSlug,
): string[] {
  const slugs = new Set<string>();
  const maxAttempts = count * MAX_ATTEMPTS_PER_SLUG;
  for (let attempt = 0; slugs.size < count; attempt++) {
    if (attempt >= maxAttempts) {
      throw new Error('No se pudieron generar slugs únicos: revisá el generador.');
    }
    slugs.add(generate());
  }
  return [...slugs];
}

// Un solo INSERT multi-fila. Los valores se validan antes de armar el texto.
export function buildBatchSql(batch: string, slugs: readonly string[]): string {
  if (!BATCH_CODE_PATTERN.test(batch)) {
    throw new Error('El código de lote usa mayúsculas, números y guiones (de 3 a 20 caracteres).');
  }
  const rows = slugs.map((slug) => {
    if (!SLUG_PATTERN.test(slug)) {
      throw new Error(`slug inválido: ${slug}`);
    }
    return `('${slug}', 'unclaimed', '${batch}')`;
  });
  return `INSERT INTO medals (slug, status, batch) VALUES ${rows.join(', ')};`;
}

export function medalUrl(slug: string): string {
  return `${PUBLIC_ORIGIN}/m/${slug}`;
}
