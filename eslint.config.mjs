import eslintConfigPrettier from 'eslint-config-prettier';
import eslintPluginAstro from 'eslint-plugin-astro';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import tseslint from 'typescript-eslint';

export default [
  {
    ignores: [
      'dist/',
      '.astro/',
      '.vercel/',
      '.agents/',
      'node_modules/',
      'src/lib/database.types.ts',
      'src/components/ui/',
    ],
  },

  // TypeScript recommended rules for .ts/.tsx
  ...tseslint.configs.recommended.map((conf) => ({
    files: ['**/*.{ts,tsx}'],
    ...conf,
  })),

  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      // Replaced by unused-imports/no-unused-vars below, so it is not reported twice.
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports' },
      ],
    },
  },

  // Astro: flat configs + accessibility
  ...eslintPluginAstro.configs['flat/recommended'],
  ...eslintPluginAstro.configs['flat/jsx-a11y-recommended'],

  // Each activation step is a single-field screen, so focusing its input is the expected behavior.
  {
    files: ['src/components/activation/{CodeStep,EmailStep}.astro'],
    rules: { 'astro/jsx-a11y/no-autofocus': 'off' },
  },

  // Allow triple-slash references in .d.ts (Astro standard)
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/triple-slash-reference': 'off',
    },
  },

  // Imports: order + unused imports and variables
  {
    plugins: {
      'unused-imports': unusedImports,
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'simple-import-sort/imports': [
        'error',
        {
          groups: [['^\\u0000'], ['^node:', '^@?\\w'], ['^@/'], ['^\\.']],
        },
      ],
      'simple-import-sort/exports': 'error',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  // Turns off every rule that conflicts with Prettier, which runs on its own (pnpm format).
  eslintConfigPrettier,
];
