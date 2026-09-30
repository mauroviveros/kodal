import type { AstroCookies } from "astro";

export const SESSION_COOKIE = "kodal_session";
/** Matches the session lifetime set by the database (15 minutes). */
export const SESSION_MAX_AGE_SECONDS = 15 * 60;

const options = {
  path: "/m",
  httpOnly: true,
  sameSite: "lax",
  secure: import.meta.env.PROD,
  maxAge: SESSION_MAX_AGE_SECONDS,
} as const;

export function setSessionCookie(cookies: AstroCookies, token: string): void {
  cookies.set(SESSION_COOKIE, token, options);
}

export function getSessionToken(cookies: AstroCookies): string | undefined {
  return cookies.get(SESSION_COOKIE)?.value;
}

export function clearSessionCookie(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE, { path: options.path });
}
