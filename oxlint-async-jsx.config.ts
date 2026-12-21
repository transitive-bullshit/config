import { defineConfig } from 'oxlint'

export default defineConfig({
  rules: {
    'typescript/no-misused-promises': [
      'error',
      { checksVoidReturn: { attributes: false } }
    ]
  }
})
