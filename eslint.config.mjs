import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';

const relativeImports = {
  group: ['./**', '../**'],
  message: 'Use absolute imports instead of relative imports.',
};

const aiInternalImports = {
  group: ['@/infrastructure/ai/**'],
  message: "Import AI infrastructure through '@/infrastructure/ai' only.",
};

const supabaseInternalImports = {
  group: ['@/infrastructure/supabase/**'],
  message: "Import Supabase through '@/infrastructure/supabase' only.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['node_modules/**', 'dist/**']),
  {
    rules: {
      '@next/next/no-html-link-for-pages': 'off',
      'react/display-name': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
      '@typescript-eslint/explicit-function-return-type': [
        'warn',
        { allowExpressions: true },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [relativeImports],
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/infrastructure/ai/index',
              message: "Import '@/infrastructure/ai' without the /index suffix.",
            },
          ],
          patterns: [relativeImports, aiInternalImports, supabaseInternalImports],
        },
      ],
    },
  },
  {
    files: ['src/infrastructure/ai/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [relativeImports, supabaseInternalImports],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      'src/app/**/*',
      'src/infrastructure/ai/**/*',
      'src/infrastructure/supabase/**/*',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/infrastructure/ai',
              message: 'Only src/app may import the AI infrastructure public API.',
            },
          ],
          patterns: [relativeImports, aiInternalImports, supabaseInternalImports],
        },
      ],
    },
  },
  {
    files: ['tests/**/*.ts', '**/*.mock.ts', 'e2e/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'react-hooks/rules-of-hooks': 'warn',
    },
  },
]);

export default eslintConfig;
