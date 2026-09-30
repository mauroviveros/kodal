import { type ActionError, isInputError } from 'astro:actions';

/** Message and per-field errors of an Astro action that just failed. */
export function describeActionError(error?: ActionError) {
  const fields: Record<string, string[] | undefined> = {};
  if (!error) return { message: undefined, fields };
  if (isInputError(error))
    return { message: undefined, fields: error.fields as typeof fields };
  return { message: error.message, fields };
}
