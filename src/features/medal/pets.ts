import type { Database } from '@/lib/database.types';

type Enums = Database['public']['Enums'];

export const SPECIES_LABELS: Record<Enums['pet_species'], string> = {
  dog: 'Perro',
  cat: 'Gato',
  other: 'Otro',
};

export const GENDER_LABELS: Record<Enums['pet_gender'], string> = {
  male: 'Macho',
  female: 'Hembra',
  unknown: 'Sin especificar',
};

export const RELATION_LABELS: Record<Enums['contact_relation'], string> = {
  owner: 'Dueño/a',
  father: 'Padre',
  mother: 'Madre',
  guardian: 'Tutor/a',
  veterinarian: 'Veterinario/a',
  emergency: 'Contacto de emergencia',
};

/** Avatar placeholder colors by species (isotipo palette). */
export const AVATAR_GRADIENTS: Record<Enums['pet_species'], string> = {
  dog: 'from-brand-blue to-brand-blue/70',
  cat: 'from-brand-yellow to-brand-orange',
  other: 'from-muted-foreground to-muted-foreground/70',
};

/** What the finder sends to the family (WhatsApp, prefilled). */
export const foundMessage = (petName: string) =>
  `Hola, encontré a ${petName}. Escaneé su medalla Kodal. ¿Podemos hablar?`;
