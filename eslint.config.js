// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier');

module.exports = defineConfig([
  expoConfig,
  prettier,
  {
    ignores: ['dist/*', '.expo/*'],
  },
  {
    // Icons go through <Icon /> of @/shared/ui (see AGENTS.md, "Marque et design").
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/shared/ui/**', 'src/shared/config/tabs.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '@expo/vector-icons', message: 'Utilise <Icon /> de @/shared/ui.' },
            { name: 'expo-symbols', message: 'Utilise <Icon /> de @/shared/ui.' },
          ],
        },
      ],
    },
  },
]);
