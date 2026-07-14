// Flat config (ESLint 9). `eslint-config-expo` já traz as regras de React,
// React Hooks, React Native e import resolution do Expo.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettier = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettier,
  {
    ignores: ['dist/*', 'node_modules/*', '.expo/*'],
  },
  {
    rules: {
      // Erros de formatação não devem quebrar o build; `npm run format` resolve.
      'prettier/prettier': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      // Falso-positivo no padrão `const X = {...} as const` + `type X`: em
      // TypeScript o valor e o tipo vivem em namespaces distintos, então não há
      // redeclaração de fato. Ver src/types/enums.ts.
      '@typescript-eslint/no-redeclare': 'off',
      // Reforça o uso do alias `@/` em vez de `../../../`.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../../*'],
              message: 'Use o alias "@/" em vez de caminhos relativos profundos.',
            },
          ],
        },
      ],
    },
  },
]);
