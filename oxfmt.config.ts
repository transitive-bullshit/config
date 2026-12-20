import { defineConfig } from 'oxfmt'

import { agentIgnores } from './agent-ignores.ts'

export default defineConfig({
  ignorePatterns: agentIgnores,
  singleQuote: true,
  jsxSingleQuote: true,
  semi: false,
  useTabs: false,
  tabWidth: 2,
  bracketSpacing: true,
  bracketSameLine: false,
  trailingComma: 'none',
  proseWrap: 'never',
  sortPackageJson: true,
  printWidth: 80
})
