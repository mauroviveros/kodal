import { createClient } from '@supabase/supabase-js';
import {
  PUBLIC_SUPABASE_ANON_KEY,
  PUBLIC_SUPABASE_URL,
} from 'astro:env/client';
import { SUPABASE_SERVICE_ROLE_KEY } from 'astro:env/server';

import type { Database } from '@/lib/database.types';

const options = { auth: { persistSession: false, autoRefreshToken: false } };

/** Anonymous client: can only call the public RPCs (see docs/database.md). */
export const supabase = createClient<Database>(
  PUBLIC_SUPABASE_URL,
  PUBLIC_SUPABASE_ANON_KEY,
  options,
);

/**
 * Service role client. Bypasses RLS: server-side only, never import this module
 * from a client component or an island (astro:env/server fails the build if you do).
 */
export const supabaseAdmin = createClient<Database>(
  PUBLIC_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  options,
);

/** Public URL of a file in the pet-avatars bucket. */
export function avatarUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${PUBLIC_SUPABASE_URL}/storage/v1/object/public/pet-avatars/${path}`;
}
