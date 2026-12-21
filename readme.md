# @fisch0920/config

> Shared TypeScript, Oxlint, and Oxfmt configs for my projects.

<p>
  <a href="https://www.npmjs.com/package/@fisch0920/config"><img alt="NPM" src="https://img.shields.io/npm/v/@fisch0920/config.svg" /></a>
  <a href="https://github.com/transitive-bullshit/config/blob/main/license"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-blue" /></a>
  <a href="https://oxc.rs"><img alt="Project uses oxfmt and oxlint" src="https://img.shields.io/badge/code_style-oxc-brightgreen.svg" /></a>
  <a href="https://github.com/transitive-bullshit/config/actions/workflows/test.yml"><img alt="Build Status" src="https://github.com/transitive-bullshit/config/actions/workflows/test.yml/badge.svg" /></a>
</p>

## Setup

Use Node 24 or newer. Install the shared config and its tools together.

```sh
pnpm add -D @fisch0920/config oxfmt oxlint tsrs typescript @types/node
```

```ts
// oxfmt.config.ts
export { default } from '@fisch0920/config/oxfmt'
```

```ts
// oxlint.config.ts
export { default } from '@fisch0920/config/oxlint'
```

```json
{
  "extends": "@fisch0920/config/tsconfig-node",
  "include": ["*.config.ts", "src"]
}
```

Use `tsconfig-react` for React projects. Keep framework-specific options in your local `tsconfig.json`. For optional [ts-reset](https://www.totaltypescript.com/ts-reset) globals, add `import '@fisch0920/config/ts-reset'` to an included `.d.ts` file.

```sh
pnpm exec oxfmt --check && pnpm exec oxlint && pnpm exec tsc --noEmit
```

### Allow async JSX handlers (opt-in)

The default flags unused disable comments as warnings and leaves explicit JSON serialization round trips alone. To let async handlers pass directly to JSX attributes, extend the opt-in after the shared preset:

```ts
import base from '@fisch0920/config/oxlint'
import asyncJsx from '@fisch0920/config/oxlint-async-jsx'

export default {
  extends: [base, asyncJsx],
  env: base.env,
  ignorePatterns: base.ignorePatterns
}
```

Only the void-return check for JSX attributes is relaxed. The rule still checks non-JSX callbacks, and the app remains responsible for handling rejection in an async handler.

## Upgrading to v3

Replace `oxlint-tsgolint` with `tsrs` and update the other peer tools together. Oxlint extends [Cloudflare's preset](https://github.com/cloudflare/oxlint-config) and uses `tsrs` for type-aware rules. Run `tsc` separately for compiler diagnostics.

Duplicate exports and imports from tests now fail linting. Test files, `playwright*.config.ts` and `scripts/test-*.ts` can still import test helpers. If you use `extends: [config]`, also set `env: config.env` and `ignorePatterns: config.ignorePatterns` on the root config.

## License

MIT © [Travis Fischer](https://x.com/transitive_bs)
