import { type ActionError, isInputError } from 'astro:actions';

/**
 * Message and per-field errors of an Astro action that just failed. `messages` replaces
 * the text of errors Astro raises before the handler runs (for example CONTENT_TOO_LARGE),
 * whose message is technical and in English.
 */
export function describeActionError(
  error?: ActionError,
  messages: Partial<Record<ActionError['code'], string>> = {},
) {
  const fields: Record<string, string[] | undefined> = {};
  if (!error) return { message: undefined, fields };
  if (isInputError(error))
    return { message: undefined, fields: error.fields as typeof fields };
  return { message: messages[error.code] ?? error.message, fields };
}
