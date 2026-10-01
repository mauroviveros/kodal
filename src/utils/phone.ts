import { parsePhoneNumberFromString } from 'libphonenumber-js';

/** Numbers typed without a country code are read as Argentine. */
const DEFAULT_COUNTRY = 'AR';

/**
 * E.164 form ("+5491112345678") of a phone typed by a person, or null if it is not a
 * valid number.
 *
 * Argentine numbers are always taken as mobiles. Written without the 15 ("11 1234-5678")
 * a mobile looks exactly like a landline, and without the 9 WhatsApp cannot reach it.
 * The whole profile (WhatsApp, "tocá para llamar") is built around a mobile, so the 9 is
 * added; a landline typed that way is the accepted loss.
 */
export function normalizePhone(input: string): string | null {
  const phone = parsePhoneNumberFromString(input, DEFAULT_COUNTRY);
  if (!phone?.isValid()) return null;

  if (phone.country === 'AR' && !phone.nationalNumber.startsWith('9')) {
    const mobile = parsePhoneNumberFromString(`+549${phone.nationalNumber}`);
    if (mobile?.isValid()) return mobile.number;
  }
  return phone.number;
}

/** "+54 9 11 1234 5678" for display. Text that does not parse is shown as stored. */
export function formatPhone(phone: string): string {
  return (
    parsePhoneNumberFromString(phone, DEFAULT_COUNTRY)?.formatInternational() ??
    phone
  );
}

// Links normalize again: numbers saved before normalization (or migrated from v1)
// may lack the country code or the 9 that WhatsApp needs.

/** Keeps a leading "+" and digits, for tel: links. */
export function toTelHref(phone: string): string {
  const cleaned = (normalizePhone(phone) ?? phone).replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

/** wa.me wants digits only, with the country code. */
export function toWhatsAppHref(phone: string, message: string): string {
  const digits = (normalizePhone(phone) ?? phone).replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
