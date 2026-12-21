import assert from 'node:assert/strict'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'

import { spawnSync } from 'cross-spawn'

const root = mkdtempSync(join(tmpdir(), 'config-consumers-'))

process.env.PATH = resolve('node_modules/.bin') + delimiter + process.env.PATH

function run(cwd, command, args, status = 0) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' })
  if (result.error) throw result.error

  assert.equal(
    result.status,
    status,
    `${cwd}: ${command} ${args.join(' ')}\n${result.stdout}\n${result.stderr}`
  )

  return result.stdout
}

// Exercise the actual tarball and resolve only declared packages from the
// frozen install. No registry access or fallback to source files.
function install() {
  const modules = join(root, 'node_modules')
  const pkg = join(modules, '@fisch0920/config')
  const archive = join(root, 'config.tgz')
  mkdirSync(pkg, { recursive: true })
  run(process.cwd(), 'pnpm', ['pack', '--out', archive])
  run(pkg, 'tar', ['-xzf', archive, '--strip-components=1'])

  const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'))

  for (const name of Object.keys({
    ...manifest.dependencies,
    ...manifest.peerDependencies,
    '@types/node': true,
    '@types/react': true
  })) {
    const dest = join(modules, name)
    mkdirSync(dirname(dest), { recursive: true })

    symlinkSync(
      resolve('node_modules', name),
      dest,
      process.platform === 'win32' ? 'junction' : 'dir'
    )
  }
}

const fixtures = [
  {
    name: 'node',
    entry: 'src/main.ts',
    code: 'export const args = process.argv.slice(2)',
    options: {}
  },
  {
    name: 'next',
    entry: 'app/page.tsx',
    code: "import { title } from '@/lib/title'\n\nexport default function Page() {\n  return <main>{title}</main>\n}",
    options: {
      jsx: 'preserve',
      types: ['react'],
      paths: { '@/*': ['./*'] },
      plugins: [{ name: 'next' }]
    }
  },
  {
    name: 'vite',
    entry: 'src/App.tsx',
    code: 'export const App = () => <main>{import.meta.url}</main>',
    options: { jsx: 'react-jsx', types: ['react'] }
  }
]

function check({ name, entry, code, options }) {
  const cwd = join(root, name)

  const write = (file, contents) => {
    mkdirSync(dirname(join(cwd, file)), { recursive: true })
    writeFileSync(join(cwd, file), contents + '\n')
  }

  const preset = name === 'node' ? 'node' : 'react'
  write('package.json', JSON.stringify({ private: true, type: 'module' }))

  write(
    'tsconfig.json',
    JSON.stringify({
      extends: '@fisch0920/config/tsconfig-' + preset,
      compilerOptions: options,
      include: ['*.config.ts', 'src', 'app', 'tests', 'lib']
    })
  )

  write(
    'oxlint.config.ts',
    name === 'next'
      ? "import base from '@fisch0920/config/oxlint'\n\nexport default {\n  extends: [base],\n  env: base.env,\n  ignorePatterns: base.ignorePatterns\n}"
      : "export { default } from '@fisch0920/config/oxlint'"
  )

  write('oxfmt.config.ts', "export { default } from '@fisch0920/config/oxfmt'")
  write(entry, code)
  write('src/reset.d.ts', "import '@fisch0920/config/ts-reset'")

  write(
    'src/filtered.ts',
    "export const names: string[] = ['Ada', null].filter(Boolean)"
  )

  write('lib/title.ts', "export const title = 'Welcome'")
  write('tests/helper.ts', 'export const answer = 42')

  const testImport =
    "import { answer } from '../tests/helper'\n\nexport const value = answer"

  write('src/example.test.ts', testImport)
  write('src/reflect.test.ts', "export const id = Reflect.get({}, 'id')")

  write(
    'src/guards.ts',
    `import { answer, type Answer } from '../lib/answer'

export function lookup(values: Answer[]): unknown {
  if (values[0] == null) return answer

  return values[0]
}

export function first(input: unknown) {
  const values = input as Answer[]

  return values[0]!
}`
  )

  write(
    'lib/answer.ts',
    'export type Answer = number\n\nexport const answer = 42'
  )

  write('scripts/test-restart.ts', testImport)
  write('scripts/cli.mjs', 'console.log(process.argv.length)')

  const configImport = testImport.replace('../tests/', './tests/')
  write('playwright.config.ts', configImport)
  write('playwright.analytics.config.ts', configImport)
  write('.agents/ignored.ts', 'Promise.resolve("ignored");')
  run(cwd, 'tsc', [])
  run(cwd, 'oxlint', ['--deny-warnings'])
  run(cwd, 'oxfmt', ['package.json', 'tsconfig.json'])
  run(cwd, 'oxfmt', ['--check'])

  write('src/style.ts', 'export const label = "Hello";')
  run(cwd, 'oxfmt', ['--check'], 1)
  run(cwd, 'oxfmt', ['src/style.ts'])

  assert.equal(
    readFileSync(join(cwd, 'src/style.ts'), 'utf8'),
    "export const label = 'Hello'\n"
  )

  write('src/indexed.ts', 'export const first: string = Array.of("a")[0]')

  const diagnostics = run(cwd, 'tsc', ['--pretty', 'false'], 2)
  assert.match(diagnostics, /indexed\.ts.*TS2322.*undefined/)

  write('src/indexed.ts', 'export const first = Array.of("a")[0]')

  write(
    'src/barrel.ts',
    "export { title } from '../lib/title'\nexport { label as title } from './style'"
  )

  write('src/reflection.ts', "export const value = Reflect.get({}, 'id')")
  write(entry, testImport)
  write('scripts/build.ts', testImport)
  write('src/test-restart.ts', testImport)

  write(
    'src/helper.js',
    "import { value } from './example.test'\n\nexport const result = value"
  )

  if (preset === 'react')
    write('src/List.tsx', 'export const items = [1].map(n => <li>{n}</li>)')

  write('src/async.ts', 'Promise.resolve(42)')

  write(
    'src/padding.ts',
    'export function one() {\n  return 1\n}\nexport function two() {\n  return 2\n}'
  )

  const report = run(cwd, 'oxlint', ['--format', 'json'], 1)

  const errors = JSON.parse(report).diagnostics.map(
    ({ filename, code, severity }) =>
      `${filename.replaceAll('\\', '/')}: ${severity} ${code}`
  )

  assert.deepEqual(
    errors.sort(),
    [
      ...(preset === 'react' ? ['src/List.tsx: error react(jsx-key)'] : []),
      'src/helper.js: error eslint(no-restricted-imports)',
      'scripts/build.ts: error eslint(no-restricted-imports)',
      'src/test-restart.ts: error eslint(no-restricted-imports)',
      `${entry}: error eslint(no-restricted-imports)`,
      'src/barrel.ts: error import(export)',
      'src/reflection.ts: error quality(no-reflect-get)',
      'src/reflection.ts: error typescript(no-unsafe-assignment)',
      'src/async.ts: error typescript(no-floating-promises)',
      'src/padding.ts: error padding(between-functions)'
    ].sort()
  )

  console.log(`✓ ${name} consumer`)
}

function checkAsyncJsx() {
  const cwd = join(root, 'async-jsx')
  mkdirSync(cwd)

  const write = (file, contents) =>
    writeFileSync(join(cwd, file), contents + '\n')

  const configFile = 'oxlint.config.ts'
  write('package.json', JSON.stringify({ private: true, type: 'module' }))

  write(
    'tsconfig.json',
    JSON.stringify({
      extends: '@fisch0920/config/tsconfig-react',
      compilerOptions: { jsx: 'react-jsx', types: ['react'] },
      include: ['*.tsx', '*.ts']
    })
  )

  write(
    'button.tsx',
    `async function save() {
  await Promise.resolve()
}

export const button = <button type='button' onClick={save}>Save</button>
`
  )

  write(
    'callback.ts',
    `function register(callback: () => void) {
  callback()
}

async function save() {
  await Promise.resolve()
}

register(save)
`
  )

  write(
    'unused.ts',
    `// oxlint-disable-next-line no-debugger
export const value = 42`
  )

  write(
    'serialization.ts',
    `export const wireValue = JSON.parse(JSON.stringify({ empty: undefined })) as unknown`
  )

  const lint = (files, status) =>
    JSON.parse(run(cwd, 'oxlint', ['--format', 'json', ...files], status))
      .diagnostics

  const misuse = (item) =>
    item.code === 'typescript(no-misused-promises)' && item.severity === 'error'

  write(configFile, "export { default } from '@fisch0920/config/oxlint'")
  assert.ok(lint(['button.tsx'], 1).some(misuse))
  assert.deepEqual(lint(['serialization.ts'], 0), [])

  write(
    configFile,
    `import base from '@fisch0920/config/oxlint'
import asyncJsx from '@fisch0920/config/oxlint-async-jsx'

export default {
  extends: [base, asyncJsx],
  env: base.env,
  ignorePatterns: base.ignorePatterns
}`
  )

  assert.deepEqual(lint(['button.tsx'], 0), [])
  assert.ok(lint(['callback.ts'], 1).some(misuse))

  const warnings = lint(['unused.ts'], 0)
  assert.equal(warnings.length, 1)
  assert.equal(warnings[0].severity, 'warning')
  assert.match(warnings[0].message, /unused.*disable/i)

  console.log('✓ async JSX opt-in consumer')
}

try {
  install()
  for (const fixture of fixtures) check(fixture)
  checkAsyncJsx()
} finally {
  rmSync(root, { recursive: true, force: true })
}
