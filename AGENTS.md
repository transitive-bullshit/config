# Shared configuration policy

- Treat `@fisch0920/config` as an opinionated shared baseline. Make a sensible policy the default instead of asking every consuming project to opt in.
- Keep top-level presets for genuinely different environments or project types, such as Node and React. An optional override export for an individual preference is a code smell: first decide whether the shared default should change. If the need is specific to one repo, keep the override in that repo.
