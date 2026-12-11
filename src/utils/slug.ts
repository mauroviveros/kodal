// Slug público de la medalla, el que va en la URL y en el QR.
// Alfabeto sin i, l, o, 0 y 1: nada que se confunda al leer el QR o la caja.
export const SLUG_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

// 13 caracteres de 31 dan unos 64,4 bits de entropía.
export const SLUG_LENGTH = 13;

// Primer valor que no entra en un número exacto de vueltas del alfabeto: 8 * 31 = 248.
// Los bytes desde ahí se descartan, así cada carácter sale con la misma probabilidad.
const UNBIASED_LIMIT = Math.floor(256 / SLUG_ALPHABET.length) * SLUG_ALPHABET.length;

type ByteSource = (count: number) => Uint8Array;

const cryptoBytes: ByteSource = (count) => crypto.getRandomValues(new Uint8Array(count));

// Choques entre slugs no se chequean acá: la clave primaria de la base los rechaza.
export function generateSlug(source: ByteSource = cryptoBytes): string {
  let slug = '';
  while (slug.length < SLUG_LENGTH) {
    for (const byte of source(SLUG_LENGTH - slug.length)) {
      if (byte < UNBIASED_LIMIT && slug.length < SLUG_LENGTH) {
        slug += SLUG_ALPHABET[byte % SLUG_ALPHABET.length];
      }
    }
  }
  return slug;
}
