// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier');

module.exports = defineConfig([
  expoConfig,
  prettier,
  {
    ignores: ['dist/*', '.expo/*', 'scripts/*'],
  },
  {
    // Features must not reach into each other. Share through src/shared instead.
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*'],
              message: 'Une feature ne doit pas importer une autre feature. Passe par src/shared (demande dans REQUESTS.md).',
            },
          ],
        },
      ],
    },
  },
]);
