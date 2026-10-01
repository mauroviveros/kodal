import type { PetGender } from '@/constants/enums';

/** "4 años", "8 meses", "1 mes". Returns null when there is no (valid) birth date. */
export function formatAge(
  birthDate: string | null | undefined,
  now: Date = new Date(),
): string | null {
  if (!birthDate) return null;
  const birth = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || birth > now) return null;

  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  if (months < 1) return 'Menos de 1 mes';
  if (months < 12) return `${months} ${months === 1 ? 'mes' : 'meses'}`;

  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? 'año' : 'años'}`;
}

/** Keeps a leading "+" and digits, for tel: links. */
export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

/** wa.me wants digits only, with the country code. */
export function toWhatsAppHref(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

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

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
