// Punto de entrada de la feature: las páginas y las acciones importan solo desde acá.
import { db } from '../../db';
import { readPublicMedal } from './public-medal';

// La única lectura de la página pública, ya atada a la base del Worker.
export const getPublicMedal = (slug: string) => readPublicMedal(slug, db);

export type { MedalStatus, PublicMedalState } from './public-medal';
export { describeReadError } from './public-medal';
