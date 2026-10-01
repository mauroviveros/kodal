import type { PetGender } from '@/constants/enums';

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? '';
}

export function initials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Spanish agreement for status words and the object pronoun, from the pet's gender. */
export function petGrammar(gender: PetGender): {
  lost: string;
  active: string;
  lo: string;
} {
  if (gender === 'male') return { lost: 'perdido', active: 'activo', lo: 'lo' };
  if (gender === 'female')
    return { lost: 'perdida', active: 'activa', lo: 'la' };
  return { lost: 'perdido/a', active: 'activo/a', lo: 'lo/la' };
}
