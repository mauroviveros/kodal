import type { EditContext } from './access';

/** Labels of the activation steps, in order. */
export const ACTIVATION_STEPS = ['Correo', 'Código', 'Datos'] as const;

export type ActivationStep = 1 | 2 | 3;

interface StepInput {
  slug: string;
  /** Session of the visitor, if their cookie maps to a live one. */
  context: EditContext | null;
  /** The visitor asked for the code step, or a wrong code was just answered. */
  codeRequested: boolean;
}

/** 1 = email, 2 = code, 3 = profile. The profile is only reachable with a verified session. */
export function resolveStep({
  slug,
  context,
  codeRequested,
}: StepInput): ActivationStep {
  const verified = context?.slug === slug && context.status === 'manufactured';
  if (verified) return 3;
  return codeRequested ? 2 : 1;
}

/** Text fields of a posted form, so a rejected form can be shown again as typed. Files are dropped. */
export async function readSubmittedValues(
  request: Request,
): Promise<Record<string, string>> {
  const data = await request
    .clone()
    .formData()
    .catch(() => undefined);
  if (!data) return {};
  return Object.fromEntries(
    [...data.entries()].filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
}
