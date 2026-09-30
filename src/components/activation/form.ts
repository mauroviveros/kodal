/** Shared look of the text controls in the activation forms. */
export const CONTROL = 'h-12 rounded-xl bg-card px-4 text-base';

/**
 * Wires a control to the message `Field` renders for it. `Field` gives its error the id
 * `<name>-error` and its hint `<name>-hint`; an id that does not exist is ignored, so
 * both are always listed.
 */
export function fieldA11y(name: string, error?: string) {
  return {
    'aria-invalid': error ? ('true' as const) : undefined,
    'aria-describedby': `${name}-error ${name}-hint`,
  };
}

/** What the profile form needs to show again a rejected submission. */
export function createFormState(
  values: Record<string, string>,
  fieldErrors: Record<string, string[] | undefined>,
) {
  const submitted = Object.keys(values).length > 0;
  return {
    /** First message of the field, if the action rejected it. */
    error: (name: string) => fieldErrors[name]?.[0],
    value: (name: string, fallback = '') => values[name] ?? fallback,
    /** Unchecked boxes are absent from a submission, so only trust it if there was one. */
    checked: (name: string, fallback: boolean) =>
      submitted ? values[name] === 'on' : fallback,
  };
}

export type FormState = ReturnType<typeof createFormState>;
