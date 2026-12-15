// Architecture rules are enforced by lint, not only by convention:
//   app  ->  features / infrastructure  ->  shared  ->  core
// Features never import each other or the app layer. Cross-feature
// communication goes through the app layer (see src/app/listeners.ts).
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const restrict = (patterns, message) => ({
  'no-restricted-imports': ['error', { patterns: patterns.map((group) => ({ group: [group], message })) }],
});

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
  {
    files: ['src/core/**/*.{ts,tsx}'],
    rules: restrict(['@/features/**', '@/shared/**', '@/app/**', '@/infrastructure/**'], 'core is the lowest layer and must not depend on upper layers.'),
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: restrict(['@/features/**', '@/app/**', '@/infrastructure/**'], 'shared must stay domain-agnostic.'),
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: restrict(
      ['@/features/**', '@/app/**', '@/infrastructure/**'],
      'Features are independent: no imports from other features, the app layer or infrastructure. Use events handled in src/app/listeners.ts.',
    ),
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*/*', '!@/features/*/ui'],
              message: 'Import features only through their public API: "@/features/<name>" (state) or "@/features/<name>/ui" (pages).',
            },
          ],
        },
      ],
    },
  },
);
