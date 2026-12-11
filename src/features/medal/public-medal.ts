import { eq } from 'drizzle-orm';
import type { db } from '../../db';
import { medals } from '../../db/schema';
import { isWellFormedSlug } from '../../utils/slug';

export type MedalStatus = (typeof medals.$inferSelect)['status'];

// "not-found" cubre el slug que no existe y el que ni siquiera tiene forma de slug:
// para quien mira, las dos respuestas son iguales.
export type PublicMedalState = 'not-found' | MedalStatus;

// La base se pasa por parámetro: así esta lógica se prueba con una base falsa,
// sin cargar `cloudflare:workers`. Solo `index.ts` conoce la base real.
export type MedalDatabase = typeof db;

export function publicStateOf(status: MedalStatus | undefined): PublicMedalState {
  return status ?? 'not-found';
}

// Solo se lee el estado: ningún otro dato de la medalla llega a la página pública.
async function readStatus(database: MedalDatabase, slug: string): Promise<MedalStatus | undefined> {
  const [row] = await database
    .select({ status: medals.status })
    .from(medals)
    .where(eq(medals.slug, slug))
    .limit(1);
  return row?.status;
}

export async function readPublicMedal(
  slug: string,
  database: MedalDatabase,
): Promise<PublicMedalState> {
  if (!isWellFormedSlug(slug)) {
    return 'not-found';
  }
  return publicStateOf(await readStatus(database, slug));
}
