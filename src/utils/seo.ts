import type { PublicMedal } from "@/schemas/medal";
import { isPublished } from "@/schemas/medal";
import { petGrammar } from "@/utils/formatters";

export interface PageMeta {
  title: string;
  description?: string;
}

const DEFAULT_TITLE = "Kodal · Siempre vuelven a casa";

/** Title and description for a medal page, from what the visitor is going to see. */
export function medalMeta(medal: PublicMedal): PageMeta {
  if (!isPublished(medal)) return { title: DEFAULT_TITLE };

  const { name, gender } = medal.pet;
  const { lost, lo } = petGrammar(gender);

  if (medal.state === "lost") {
    return {
      title: `${name} está ${lost} · Kodal`,
      description: `${name} está ${lost}. Si ${lo} encontraste, contactá a su familia desde este perfil.`,
    };
  }
  return {
    title: `${name} · Kodal`,
    description: `Perfil de ${name}. Si ${lo} encontraste, contactá a su familia desde acá.`,
  };
}
