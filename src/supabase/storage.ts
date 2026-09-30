import { PUBLIC_SUPABASE_URL } from "astro:env/client";

/** Public URL of a file in the pet-avatars bucket. */
export function avatarUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${PUBLIC_SUPABASE_URL}/storage/v1/object/public/pet-avatars/${path}`;
}
