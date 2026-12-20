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
pnpm add -D @fisch0920/config oxfmt oxlint oxlint-tsgolint typescript @types/node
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

## Upgrading to v3

Update all four peer tools together. Oxlint uses `oxlint-tsgolint` for type-aware rules. Duplicate exports and imports from tests now fail linting. Test files, `playwright*.config.ts` and `scripts/test-*.ts` can still import test helpers. If you customize Oxlint, spread the shared config to preserve its ignore patterns.

## License

MIT © [Travis Fischer](https://x.com/transitive_bs)
