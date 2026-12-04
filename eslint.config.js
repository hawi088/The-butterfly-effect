import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['dist', 'coverage', 'node_modules'],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['src/physics/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-dom',
                '@/numerical*',
                '@/simulation*',
                '@/rendering*',
                '@/analysis*',
                '@/components*',
                '@/app*',
                '../numerical*',
                '../simulation*',
                '../rendering*',
                '../analysis*',
                '../components*',
                '../app*',
              ],
              message:
                'src/physics must stay pure and independent of numerical, simulation, rendering, analysis, and UI layers.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/numerical/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-dom',
                '@/physics*',
                '@/simulation*',
                '@/rendering*',
                '@/analysis*',
                '@/components*',
                '@/app*',
                '../physics*',
                '../simulation*',
                '../rendering*',
                '../analysis*',
                '../components*',
                '../app*',
              ],
              message:
                'src/numerical must remain a generic ODE integration layer independent of physics, rendering, and UI layers.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/simulation/**/*.ts', 'src/analysis/**/*.ts', 'src/rendering/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-dom', '@/components*', '@/app*', '../components*', '../app*'],
              message:
                'Core engine modules (simulation, analysis, rendering) must not depend on React or UI components.',
            },
          ],
        },
      ],
    },
  },
  eslintConfigPrettier,
);
