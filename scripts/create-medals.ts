// Genera un lote de medallas: un SQL para D1 y un SVG de QR por medalla.
// Uso: pnpm medals:create <CODIGO_LOTE> <CANTIDAD>
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import QRCode from 'qrcode';
import {
  buildBatchSql,
  generateUniqueSlugs,
  medalUrl,
  parseBatchInput,
  QR_OPTIONS,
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

async function main(): Promise<void> {
  const [batchCode, countText] = process.argv.slice(2);
  if (!batchCode || !countText) {
    throw new Error('Uso: pnpm medals:create <CODIGO_LOTE> <CANTIDAD>');
  }

  const { batch, count } = parseBatchInput(batchCode, countText);
  const slugs = generateUniqueSlugs(count);
  const outDir = join(OUTPUT_ROOT, batch);
  await createBatchFolder(outDir);
  await mkdir(join(outDir, 'qr'));

  await writeFile(join(outDir, 'batch.sql'), `${buildBatchSql(batch, slugs)}\n`);
  for (const slug of slugs) {
    const svg = await QRCode.toString(medalUrl(slug), { ...QR_OPTIONS, type: 'svg' });
    await writeFile(join(outDir, 'qr', `${slug}.svg`), svg);
  }

  console.log(`Lote ${batch}: ${count} medallas en ${outDir}`);
  console.log(
    `Aplicar en local: pnpm exec wrangler d1 execute kodal --local --file=${join(outDir, 'batch.sql')}`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
