import { describe, expect, it } from 'vitest';

import { isLikelyBot } from './bots';

describe('isLikelyBot', () => {
  it.each([
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36',
  ])('lets real browsers through: %s', (userAgent) => {
    expect(isLikelyBot(userAgent)).toBe(false);
  });

  it.each([
    'WhatsApp/2.23',
    'facebookexternalhit/1.1',
    'Slackbot-LinkExpanding 1.0',
    'curl/8.4.0',
    'Googlebot/2.1',
    'TelegramBot',
  ])('flags link previews and scripts: %s', (userAgent) => {
    expect(isLikelyBot(userAgent)).toBe(true);
  });

  it('treats a missing user agent as a bot', () => {
    expect(isLikelyBot(null)).toBe(true);
    expect(isLikelyBot('')).toBe(true);
  });
});
