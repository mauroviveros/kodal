import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

// `env.DB` es el binding de D1 declarado en wrangler.jsonc.
export const db = drizzle(env.DB, { schema });
