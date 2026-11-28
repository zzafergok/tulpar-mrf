import js from '@eslint/js';
import expoConfig from 'eslint-config-expo/flat.js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const FEATURE_INTERNAL_PATTERNS = [
  {
    group: ['@/features/*/*', '@/features/*/**/*', '!@/features/*/index', '!@/features/*/index.ts'],
    message:
      'Features may only import other features via their public barrel (@/features/<feature>).',
  },
];

const FIRESTORE_FORBIDDEN_PATTERNS = [
  {
    group: ['@react-native-firebase/firestore', '@/core/firebase/firestore'],
    message:
      'Firestore access is restricted to src/features/*/api/*.repository.ts and src/core/firebase/*.',
  },
];

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/lib/**',
      '**/.expo/**',
      'apps/mobile/ios/**',
      'apps/mobile/android/**',
      'coverage/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['apps/mobile/**/*.{ts,tsx}'],
    extends: [expoConfig],
    rules: {
      'import/no-unresolved': 'off',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: [
      '**/*.config.js',
      '**/*.config.mjs',
      '**/*.cjs',
      'apps/mobile/jest.setup.ts',
      'apps/mobile/test/**/*',
      'scripts/**/*.ts',
    ],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    files: ['apps/mobile/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...FIRESTORE_FORBIDDEN_PATTERNS,
            ...FEATURE_INTERNAL_PATTERNS.map((p) => ({
              ...p,
              group: [
                '@/features/*/api/*',
                '@/features/*/hooks/*',
                '@/features/*/components/*',
                '@/features/*/schemas',
              ],
            })),
          ],
        },
      ],
    },
  },
  {
    files: [
      'apps/mobile/src/components/**/*.{ts,tsx}',
      'apps/mobile/src/features/**/screens/**/*.{ts,tsx}',
      'apps/mobile/src/features/**/components/**/*.{ts,tsx}',
      'apps/mobile/src/features/**/hooks/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [...FIRESTORE_FORBIDDEN_PATTERNS, ...FEATURE_INTERNAL_PATTERNS],
        },
      ],
    },
  },
  {
    files: ['apps/mobile/src/features/**/*.{ts,tsx}'],
    ignores: ['apps/mobile/src/features/**/api/*.repository.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [...FIRESTORE_FORBIDDEN_PATTERNS, ...FEATURE_INTERNAL_PATTERNS],
        },
      ],
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    },
  },
);
