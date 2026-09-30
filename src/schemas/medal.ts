import { z } from 'zod';

const pet = z.object({
  name: z.string(),
  species: z.enum(['dog', 'cat', 'other']),
  gender: z.enum(['male', 'female', 'unknown']),
  breed: z.string().nullish(),
  birth_date: z.string().nullish(),
  avatar_path: z.string().nullish(),
  notes: z.string().nullish(),
  deceased: z.boolean(),
});

// jsonb_strip_nulls in the RPC: hidden or empty fields are simply absent.
const contact = z
  .object({
    full_name: z.string(),
    relation: z.enum([
      'owner',
      'father',
      'mother',
      'guardian',
      'veterinarian',
      'emergency',
    ]),
    phone: z.string().optional(),
    email: z.string().optional(),
    zone: z.string().optional(),
  })
  .nullable();

const published = {
  slug: z.string(),
  updated_at: z.string().nullish(),
  lost_message: z.string().nullish(),
  pet,
  contact,
};

/** Shape returned by public.get_public_profile (see docs/database.md). */
export const publicMedalSchema = z.discriminatedUnion('state', [
  z.object({ state: z.literal('not_found') }),
  z.object({ state: z.literal('redirect'), slug: z.string() }),
  z.object({ state: z.literal('unavailable'), slug: z.string() }),
  z.object({ state: z.literal('unclaimed'), slug: z.string() }),
  z.object({ state: z.literal('disabled'), slug: z.string() }),
  z.object({ state: z.literal('active'), ...published }),
  z.object({ state: z.literal('lost'), ...published }),
]);

export type PublicMedal = z.infer<typeof publicMedalSchema>;
export type PublishedMedal = Extract<PublicMedal, { state: 'active' | 'lost' }>;

/** A medal with a pet to show: active or lost. */
export function isPublished(medal: PublicMedal): medal is PublishedMedal {
  return medal.state === 'active' || medal.state === 'lost';
}
