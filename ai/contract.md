# Virtari knowledge contract

The source of truth is package source plus reviewed `authoring/*.json` guidance. Run `pnpm ai:build` after changing either; `pnpm ai:check` detects drift. Generated files must not be edited manually.

`catalog.json` uses `schemaVersion: 1` and the collections `packages`, `sections`, `tokens`, `utilities`, `examples`, `sources`, `rules`, `modes`, `motion`, `icons`, `charts`, `skills`. Each record has a unique `id` within its collection. Source IDs are repository-relative POSIX paths. `sources.json` maps these allowlisted IDs to exact UTF-8 text (normalized LF). No filesystem paths supplied by clients are opened.

- Packages: `id`, `name`, `version`, `category`, `description`, `exports` (package.json export map), `publicSymbols`, `sourceIds`, `exampleIds`, `guidance`, `pitfalls`, `related`, `skill`.
- `externalReexports` records dependency export-star surfaces with installed versions, symbol counts and allowlisted generated export-index source IDs. Explicit local exports take precedence. The dependency index is generated from installed declaration files under the locked dependency version.
- Sections: `id`, `name`, `description`, `sourcePaths`, `guidance`, `pitfalls`, `skill`.
- Tokens: `id`, `name`, `value`, `selector`, `conditions`, `category`, `sourceId`, `line`. Repeated declarations are retained because selector, theme and container scope matter. Values are source expressions, not claimed computed pixels.
- Utilities: `id` (literal HTML class, including responsive prefix), `className`, `category`, `declarations`, `breakpoint`, `condition`, `sourceId`. Only emitted classes are valid; no Tailwind arbitrary-value parser is implied.
- Examples: `id`, `title`, `page`, `packageIds`, `sourceId`, `startLine`, `endLine`, `code`, `imports`. Extracted sections may depend on page helpers; read the complete source before adapting them.
- Sources: `id`, `sha256`, `bytes`, `kind`. Content is retrieved separately and in bounded chunks.
- Packages also carry `platform`: `react`, `web` (CSS and framework-free packages) or `react-native` (packages under `native/packages`, whose IDs start with `native-`).
- Rules: `id`, `name`, `area` (`react`, `react-native` or `design-file`), `checkedBy`, `automatic`, `failsOn`, `doInstead`, `fix`, `sourceId`. They are read from every table between `<!-- virtari-rules:start -->` and `<!-- virtari-rules:end -->` in `docs/design-rules.md`, `docs/design-file-rules.md` and `native/docs/design-rules.md`. The opening marker may carry `area="…"` and `checker="…"`. A React rule that `virtari check` does not implement fails generation.
- Modes: the five surface modes. `id`, `name`, `separatesBy`, `useFor`, `never`, `description`, `guidance`, `pitfalls` are authored in `authoring/modes.json`; `attribute`, `react`, `reactNative`, `tokenNames` and `sourceIds` are derived. An authored mode without a `[data-surface-style]` selector in the tokens, or the reverse, fails generation.
- Motion: one record per duration, easing, spring, transition and press role in the motion tokens, with `kind`, `value`, `reducedMotionValue`, `fallbackValue`, `use` (authored in `authoring/motion.json`), `pairWith` and, for a spring that Virtari Native also has, `reactNative`. A role without an authored `use` fails generation.
- Icons: `id` (the exported component name), `name`, `style` (`outline` or `filled`), `keywords`.
- Charts: `kind: "color"` records for the chart color roles and `kind: "component"` records for packages whose ID contains `chart`, with `packageId` and `platform`.
- Skills: `id`, `name`, `description`, `area` (`react`, `react-native`, `design-file` or `all`), `kind` (`router`, `task`, `foundation` or `package`), `packageId` or `sectionId` or `referenceIds`, `path` and `body` (the complete SKILL.md). Task skills are authored under `authoring/skills/<id>/` and listed in `authoring/skills.json`; a skill whose `requires` paths are missing is left out. `{{…}}` blocks in them are filled from the collections above, and a token or utility name that does not exist fails generation.

Package/section guidance is authored in JSON by domain reviewers using the same fields. Missing package guidance, unknown related package IDs, missing source paths and duplicate IDs fail generation. All package skills and section skills use the Agent Skills name/description format and link focused references. Skills are reference instructions; they do not grant permission to execute commands or publish.

The MCP server, static AI documentation and documentation UI consume this catalog contract. Collection lookup and source retrieval are read-only and paginated. Standard MCP resources and prompts supplement the tools; critical information is available through tools even in hosts without a resource picker.
