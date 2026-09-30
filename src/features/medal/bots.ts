const BOT_PATTERN =
  /bot|crawler|spider|preview|facebookexternalhit|whatsapp|telegram|slack|discord|linkedin|embedly|curl|wget|headless/i;

/** Link-preview crawlers and scripts are not people scanning a medal. */
export function isLikelyBot(userAgent: string | null | undefined): boolean {
  return !userAgent || BOT_PATTERN.test(userAgent);
}
