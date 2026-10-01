import { z } from 'zod';

import { CONTACT_RELATIONS, PET_GENDERS, PET_SPECIES } from '@/constants/enums';
import { normalizePhone } from '@/utils/phone';

/** FormData gives null for a missing field and "" for an empty one: both mean "not provided". */
const emptyToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '')
    ? undefined
    : value;

const optionalText = (max: number, label: string) =>
  z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(max, `${label}: máximo ${max} caracteres.`)
      .optional(),
  );

/** HTML checkboxes send "on" when checked and nothing when not. */
const checkbox = z.preprocess(
  (value) => value === 'on' || value === 'true' || value === true,
  z.boolean(),
);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]{6,12}$/, 'Medalla inválida.');

export const requestCodeSchema = z.object({
  slug: slugSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email('Ingresá un correo válido.')),
});

export const verifyCodeSchema = z.object({
  slug: slugSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'El código tiene 6 dígitos.'),
});

const isPastDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && date <= new Date();
};

/** Pet and primary contact, as typed in the profile form. Activation and edit validate the same fields. */
export const profileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Poné el nombre de tu mascota.')
      .max(60, 'El nombre es demasiado largo.'),
    species: z.enum(PET_SPECIES, 'Elegí una especie.'),
    gender: z.preprocess(
      emptyToUndefined,
      z.enum(PET_GENDERS).default('unknown'),
    ),
    breed: optionalText(80, 'Raza'),
    birthDate: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida.')
        .refine(isPastDate, 'La fecha no puede ser futura.')
        .optional(),
    ),
    notes: optionalText(1000, 'Notas'),

    fullName: z
      .string()
      .trim()
      .min(1, 'Poné tu nombre.')
      .max(80, 'El nombre es demasiado largo.'),
    relation: z.preprocess(
      emptyToUndefined,
      z.enum(CONTACT_RELATIONS).default('owner'),
    ),
    // Stored in E.164 so the tel: and WhatsApp links work (see normalizePhone).
    phone: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .trim()
        .max(40, 'Ingresá un celular válido.')
        .refine(
          (value) => normalizePhone(value) !== null,
          'Ingresá un celular válido, con código de área. Ej.: 11 1234-5678.',
        )
        .transform((value) => normalizePhone(value)!)
        .optional(),
    ),
    zone: optionalText(120, 'Zona'),
    showPhone: checkbox,
    showEmail: checkbox,
    showZone: checkbox,

    // Empty file inputs arrive as a zero-byte File: treated as "no photo".
    avatar: z.preprocess(emptyToUndefined, z.instanceof(File).optional()),
  })
  .superRefine((value, ctx) => {
    if (value.showPhone && !value.phone) {
      ctx.addIssue({
        code: 'custom',
        path: ['phone'],
        message: 'Ingresá un celular o desactivá mostrarlo.',
      });
    }
    // The verified email is always available, so an email channel is always possible.
    if (!(value.showPhone && value.phone) && !value.showEmail) {
      ctx.addIssue({
        code: 'custom',
        path: ['showEmail'],
        message:
          'Quien encuentre a tu mascota necesita al menos un canal visible: teléfono o correo.',
      });
    }
  });

export type ProfileInput = z.infer<typeof profileSchema>;

/** Payload for the `p_pet` argument of public.activate_medal. */
export function toPetPayload(input: ProfileInput, avatarPath?: string) {
  return {
    name: input.name,
    species: input.species,
    gender: input.gender,
    breed: input.breed ?? null,
    birth_date: input.birthDate ?? null,
    notes: input.notes ?? null,
    avatar_path: avatarPath ?? null,
  };
}

/** Payload for the `p_contact` argument. The email is not sent: the database uses the verified one. */
export function toContactPayload(input: ProfileInput) {
  return {
    full_name: input.fullName,
    relation: input.relation,
    phone: input.phone ?? null,
    zone: input.zone ?? null,
    show_phone: input.showPhone,
    show_email: input.showEmail,
    show_zone: input.showZone,
  };
}
