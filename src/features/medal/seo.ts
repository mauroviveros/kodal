import { DEFAULT_TITLE, SITE_NAME } from '@/constants/site';
import { petGrammar } from '@/utils/text';

import { isPublished, type PublicMedal } from './schema';

export interface PageMeta {
  title: string;
  description?: string;
}

/** Title and description for a medal page, from what the visitor is going to see. */
export function medalMeta(medal: PublicMedal): PageMeta {
  if (!isPublished(medal)) return { title: DEFAULT_TITLE };

  const { name, gender } = medal.pet;
  const { lost, lo } = petGrammar(gender);

  if (medal.state === 'lost') {
    return {
      title: `${name} está ${lost} · ${SITE_NAME}`,
      description: `${name} está ${lost}. Si ${lo} encontraste, contactá a su familia desde este perfil.`,
    };
  }
  return {
    title: `${name} · ${SITE_NAME}`,
    description: `Perfil de ${name}. Si ${lo} encontraste, contactá a su familia desde acá.`,
  };
}
