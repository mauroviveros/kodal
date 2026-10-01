/** Everything a use case can reject with, as stable codes the UI can translate. */
export type DomainErrorCode =
  | 'invalid_email'
  | 'rate_limited'
  | 'unavailable'
  | 'invalid_code'
  | 'code_locked'
  | 'invalid_session'
  | 'not_activatable'
  | 'invalid_image'
  | 'photo_too_large'
  | 'mail_failed';

export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string = code,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}
