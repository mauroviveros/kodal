// Genera un lote de medallas: un SQL para D1 y un SVG de QR por medalla.
// Uso: pnpm medals:create <CODIGO_LOTE> <CANTIDAD>
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  buildBatchSql,
  generateUniqueSlugs,
  medalQrSvg,
  parseBatchInput,
} from '../src/features/medal/batch';

// Carpeta local, ignorada por git: los slugs de medallas sin activar dan acceso a su página.
const OUTPUT_ROOT = '.medals';

async function createBatchFolder(outDir: string): Promise<void> {
  // La raíz puede no existir en el primer lote; el lote en sí tiene que ser nuevo.
  await mkdir(OUTPUT_ROOT, { recursive: true });
  try {
    await mkdir(outDir);
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error && error.code === 'EEXIST') {
      throw new Error(`Ya existe el lote en ${outDir}: elegí otro código.`);
    }
    throw error;
  }
}

async function writeBatch(outDir: string, batch: string, slugs: string[]): Promise<void> {
  await mkdir(join(outDir, 'qr'));
  await writeFile(join(outDir, 'batch.sql'), `${buildBatchSql(batch, slugs)}\n`);
  for (const slug of slugs) {
    await writeFile(join(outDir, 'qr', `${slug}.svg`), medalQrSvg(slug));
  }
}

async function main(): Promise<void> {
  const [batchCode, countText] = process.argv.slice(2);
  if (!batchCode || !countText) {
    throw new Error('Uso: pnpm medals:create <CODIGO_LOTE> <CANTIDAD>');
  }

  const { batch, count } = parseBatchInput(batchCode, countText);
  const slugs = generateUniqueSlugs(count);
  const outDir = join(OUTPUT_ROOT, batch);
  await createBatchFolder(outDir);
  try {
    await writeBatch(outDir, batch, slugs);
  } catch (error: unknown) {
    // Se borra solo la carpeta que esta corrida creó: así un reintento con el mismo código funciona.
    await rm(outDir, { recursive: true, force: true });
    throw error;
  }

  console.log(`Lote ${batch}: ${count} medallas en ${outDir}`);
  console.log(
    `Aplicar en local: pnpm exec wrangler d1 execute kodal --local --file=${join(outDir, 'batch.sql')}`,
  );
  console.log(
    'Aplicá el SQL antes de imprimir: si falla, estos QR son de medallas que no existen.',
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
