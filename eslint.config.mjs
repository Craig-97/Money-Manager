import importPlugin from 'eslint-plugin-import-x';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';
import globals from 'globals';
import prettier from 'eslint-plugin-prettier';
import unusedImports from 'eslint-plugin-unused-imports';

export default [
  {
    ignores: ['src/graphql/generated/**']
  },
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    languageOptions: {
      parser: typescriptParser,
      ecmaVersion: 2021,
      sourceType: 'module',
      globals: {
        ...globals.browser
      }
    },
    plugins: {
      '@typescript-eslint': typescript,
      'react-hooks': reactHooksPlugin,
      'import-x': importPlugin,
      prettier: prettier,
      'unused-imports': unusedImports
    },
    rules: {
      ...reactHooksPlugin.configs.flat.recommended.rules,
      'prettier/prettier': 'error',
      ...typescript.configs.recommended.rules,
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^(_|key$)',
          varsIgnorePattern: '^(_|key$)',
          caughtErrorsIgnorePattern: '^_'
        }
      ],
      '@typescript-eslint/no-unused-expressions': ['error', { allowTernary: true }],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'no-type-imports'
        }
      ],
      '@typescript-eslint/no-empty-function': 'warn',
      // Two arguments at most; more, or anything optional or a flag, go in one options object
      'max-params': 'off',
      '@typescript-eslint/max-params': ['error', { max: 2 }],
      // One ternary inside another at most; deeper goes in a lookup, a switch or early returns
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ConditionalExpression > ConditionalExpression > ConditionalExpression',
          message:
            'Ternaries nest one deep at most. Use a lookup object, a switch or a helper with early returns.'
        }
      ],
      // Import rules
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['sibling', 'parent'], 'index', 'unknown'],
          pathGroups: [
            {
              pattern: 'react',
              group: 'external',
              position: 'before'
            },
            {
              pattern: '@**/**',
              group: 'external',
              position: 'after'
            },
            {
              pattern: '{graphql,@apollo/**}',
              group: 'external',
              position: 'after'
            },
            {
              pattern: '{zustand,zustand/**}',
              group: 'external',
              position: 'after'
            },
            {
              pattern: '~/{app,components,pages}{,/**}',
              group: 'internal',
              position: 'before'
            },
            {
              pattern: '~/{hooks,state,graphql,lib,constants}{,/**}',
              group: 'internal',
              position: 'before'
            },
            {
              pattern: '**.css',
              group: 'unknown',
              position: 'after'
            }
          ],
          pathGroupsExcludedImportTypes: ['react'],
          'newlines-between': 'never',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true
          }
        }
      ],
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          args: 'after-used',
          argsIgnorePattern: '^(_|key$)',
          varsIgnorePattern: '^(_|key$)',
          caughtErrorsIgnorePattern: '^_'
        }
      ]
    }
  }
];
