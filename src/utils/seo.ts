import type { PublicProfile } from "@/schemas/profile";
import { isPublished } from "@/schemas/profile";
import { petGrammar } from "@/utils/formatters";

export interface PageMeta {
  title: string;
  description?: string;
}

const DEFAULT_TITLE = "Kodal · Siempre vuelven a casa";

/** Title and description for a medal page, from what the visitor is going to see. */
export function profileMeta(profile: PublicProfile): PageMeta {
  if (!isPublished(profile)) return { title: DEFAULT_TITLE };

  const { name, gender } = profile.pet;
  const { lost, lo } = petGrammar(gender);

  if (profile.state === "lost") {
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
