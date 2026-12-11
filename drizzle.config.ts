import { defineConfig } from 'drizzle-kit';

// Drizzle Kit solo genera el SQL; las migraciones las aplica Wrangler (`pnpm db:migrate:local`).
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/db/schema.ts',
  out: './drizzle',
});
