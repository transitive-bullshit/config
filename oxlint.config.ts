import { join } from 'node:path'

import cloudflare from '@cloudflare/oxlint-config'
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
  extends: [cloudflare],
  jsPlugins: [{ name: 'padding', specifier: paddingPlugin }],
  env: cloudflare.env,
  categories: {
    correctness: 'error'
  },
  options: {
    reportUnusedDisableDirectives: 'warn',
    typeAware: true,
    typeCheck: false
  },
  ignorePatterns: [
    '**/pnpm-workspace.yaml',
    ...agentIgnores,
    ...cloudflare.ignorePatterns,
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
    // Allow guard clauses, T[] and mixed value/type imports.
    curly: 'off',
    'typescript/array-type': 'off',
    'import/consistent-type-specifier-style': 'off',
    'import/no-namespace': 'off',
    'no-console': 'off',
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'quality/no-array-filter-map': 'off',
    'jsx-a11y/prefer-tag-over-role': 'off',
    '@nkzw/no-instanceof': 'off',

    // These autofixes can change the inferred types of existing code.
    'typescript/no-unnecessary-type-assertion': 'off',
    'unicorn/prefer-set-has': 'off',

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
    'typescript/no-non-null-assertion': 'off',
    'typescript/no-unsafe-type-assertion': 'off',
    'typescript/ban-ts-comment': 'error',
    'typescript/no-duplicate-enum-values': 'error',
    'typescript/no-empty-object-type': 'error',
    'typescript/no-extra-non-null-assertion': 'error',
    'typescript/no-misused-new': 'error',
    // JSX handlers can be async; keep void-return checks for other callbacks.
    'typescript/no-misused-promises': [
      'error',
      { checksVoidReturn: { attributes: false } }
    ],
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

    // Keep syntax preferences out of automatic fixes.
    'unicorn/consistent-function-scoping': 'off',
    'unicorn/numeric-separators-style': 'off',
    'unicorn/prefer-at': 'off',
    'unicorn/prefer-import-meta-properties': 'off',
    'unicorn/prefer-single-call': 'off',
    'unicorn/prefer-structured-clone': 'off',
    'unicorn/prefer-string-raw': 'off',
    'unicorn/prefer-string-replace-all': 'off',

    // unicorn rules
    'unicorn/catch-error-name': [
      'error',
      {
        name: 'err'
      }
    ],
    'unicorn/switch-case-braces': ['error', 'avoid'],

    // Keep permissive types at external data boundaries.
    'quality/no-chained-type-assertions': 'off',
    'quality/no-unknown-returns': 'off',
    'quality/no-unsafe-dictionary-type': 'off',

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
        'quality/no-conditional-empty-object-spread': 'off',
        'quality/no-reflect-apply': 'off',
        'quality/no-reflect-get': 'off',
        'quality/no-unknown-type-aliases': 'off',
        'quality/no-widen-then-assert': 'off'
      }
    }
  ]
})
