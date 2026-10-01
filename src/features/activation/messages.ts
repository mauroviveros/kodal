import type { DomainErrorCode } from './errors';

/** User-facing copy for every domain error, in one place. */
export const ERROR_MESSAGES: Record<DomainErrorCode, string> = {
  invalid_email: 'Ese correo no parece válido. Revisalo e intentá de nuevo.',
  rate_limited:
    'Pediste demasiados códigos. Esperá un rato e intentá de nuevo.',
  unavailable: 'Esta medalla no se puede activar en este momento.',
  invalid_code:
    'El código no es correcto o ya venció. Revisalo o pedí uno nuevo.',
  code_locked: 'Superaste los intentos permitidos. Pedí un código nuevo.',
  invalid_session: 'Tu sesión venció. Verificá tu correo de nuevo para seguir.',
  not_activatable: 'Esta medalla ya no se puede activar.',
  invalid_image: 'No pudimos leer la foto. Probá con un JPG, PNG o WebP.',
  photo_too_large:
    'La foto es muy pesada: puede tener hasta 4 MB. Probá con otra.',
  mail_failed: 'No pudimos enviar el correo. Intentá de nuevo en unos minutos.',
};
