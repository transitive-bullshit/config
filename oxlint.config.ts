import { join } from 'node:path'

import { defineConfig } from 'oxlint'

import { agentIgnores } from './agent-ignores.ts'

// Local padding rules. The plugin sits next to this config both in source
// (`oxlint-plugin/index.ts`) and once bundled (`build/oxlint-plugin/index.mjs`).
const paddingPlugin = join(
  import.meta.dirname,
  'oxlint-plugin',
  import.meta.filename.endsWith('.ts') ? 'index.ts' : 'index.mjs'
)

export default defineConfig({
  $schema: './node_modules/oxlint/configuration_schema.json',
  plugins: ['typescript', 'unicorn', 'oxc', 'import', 'react', 'vitest'],
  jsPlugins: [
    '@fisch0920/oxlint-plugin-anti-slop',
    { name: 'padding', specifier: paddingPlugin }
  ],
  env: {
    builtin: true
  },
  categories: {
    correctness: 'error'
  },
  options: {
    typeAware: true
  },
  ignorePatterns: [
    '**/pnpm-workspace.yaml',
    ...agentIgnores,
    '**/node_modules/**',
    '**/build/**',
    '**/dist/**',
    '**/.next/**',
    '**/.cache/**',
    '**/.vercel/**',
    '**/.pnpm-store/**',
    '**/playwright-report/**',
    '**/server-build/**',
    '**/coverage/**'
  ],
  rules: {
    // general rules
    'no-array-constructor': 'error',
    'no-new-func': 'error',
    'no-template-curly-in-string': 'error',
    // Only check exports. Import resolution depends on the consumer's bundler.
    'import/default': 'off',
    'import/namespace': 'off',
    'import/export': 'error',
    'no-constant-condition': 'off',

    // typescript rules
    'typescript/ban-ts-comment': 'error',
    'typescript/no-duplicate-enum-values': 'error',
    'typescript/no-empty-object-type': 'error',
    'typescript/no-extra-non-null-assertion': 'error',
    'typescript/no-misused-new': 'error',
    'typescript/no-namespace': 'error',
    'typescript/no-non-null-asserted-optional-chain': 'error',
    'typescript/no-require-imports': 'error',
    'typescript/no-this-alias': 'error',
    'typescript/no-unnecessary-type-constraint': 'error',
    'typescript/no-unsafe-declaration-merging': 'error',
    'typescript/no-unsafe-function-type': 'error',
    'typescript/no-wrapper-object-types': 'error',
    'typescript/prefer-as-const': 'error',
    'typescript/prefer-namespace-keyword': 'error',
    'typescript/triple-slash-reference': 'error',
    'typescript/adjacent-overload-signatures': 'error',
    'typescript/ban-tslint-comment': 'error',
    'typescript/class-literal-property-style': 'error',
    'typescript/consistent-generic-constructors': 'error',
    'typescript/consistent-type-assertions': 'error',
    'typescript/no-confusing-non-null-assertion': 'error',
    'typescript/no-inferrable-types': 'error',
    'typescript/prefer-for-of': 'error',
    'typescript/prefer-function-type': 'error',

    // vitest rules
    'vitest/no-focused-tests': 'error',
    'vitest/require-to-throw-message': 'off',

    // unicorn rules
    'unicorn/catch-error-name': [
      'error',
      {
        name: 'err'
      }
    ],
    'unicorn/switch-case-braces': ['error', 'avoid'],

    // anti-slop rules
    'anti-slop/no-conditional-empty-object-spread': 'error',
    'anti-slop/no-module-mocking': 'error',
    'anti-slop/no-object-parameters': 'error',
    'anti-slop/no-reflect-apply': 'error',
    'anti-slop/no-reflect-get': 'error',
    'anti-slop/no-shape-in-symbol-names': 'error',
    'anti-slop/no-unknown-type-aliases': 'error',
    'anti-slop/no-widen-then-assert': 'error',

    // padding rules
    'padding/around-multiline-statements': 'error',
    'padding/around-type-definitions': 'error',
    'padding/between-declaration-groups': 'error',
    'padding/between-functions': 'error'
  },
  overrides: [
    {
      // source files
      files: ['**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '**/tests/**',
                  '**/__tests__/**/*',
                  '**/*.test',
                  '**/*.spec',
                  '**/*.test.*',
                  '**/*.spec.*'
                ],
                message: 'Do not import test files in source files'
              }
            ]
          }
        ]
      }
    },
    {
      // Test runners can import helpers while retaining the other source rules.
      files: ['**/playwright*.config.ts', '**/scripts/test-*.ts'],
      rules: {
        'no-restricted-imports': 'off'
      }
    },
    {
      // test files
      files: ['**/tests/**', '**/__tests__/**/*', '**/*.test.*', '**/*.spec.*'],
      rules: {
        'no-restricted-imports': 'off',
        'typescript/ban-ts-comment': 'off',
        'anti-slop/no-module-mocking': 'off',
        'anti-slop/no-conditional-empty-object-spread': 'off',
        'anti-slop/no-object-parameters': 'off',
        'anti-slop/no-reflect-apply': 'off',
        'anti-slop/no-reflect-get': 'off',
        'anti-slop/no-shape-in-symbol-names': 'off',
        'anti-slop/no-unknown-type-aliases': 'off',
        'anti-slop/no-widen-then-assert': 'off'
      }
    }
  ]
})
