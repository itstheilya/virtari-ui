# @virtari-packages/utilities

Utility CSS classes (spacing, sizing, layout, z-index) driven by Virtari tokens.

> **Private package.** Published to GitHub Packages and consumable only with a GitHub Personal Access Token that has `read:packages` scope. See [Install from GitHub Packages](#install-from-github-packages) below.

---

## Install from GitHub Packages

Create or edit `.npmrc` at the root of the consuming project:

```ini
@virtari-packages:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Export a token with `read:packages` permission (locally or in CI):

```bash
export GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxx
```

Then install as you would any scoped package:

```bash
npm install @virtari-packages/utilities
# or
pnpm add @virtari-packages/utilities
# or
yarn add @virtari-packages/utilities
```

## Peer dependencies

`react` `^18` or `^19`, alongside `react-dom`.

## Usage

```tsx
import { /* … */ } from "@virtari-packages/utilities";
```

### Import styles

```ts
import "@virtari-packages/utilities/styles";
```

Styles sit in the `design-system.components` cascade layer so your app can override them without `!important`.

## Design tokens

This package reads `@virtari-packages/tokens` CSS variables. Import the token layer once at the root of your app:

```ts
import "@virtari-packages/tokens";
```

Override any `--vds-*` custom property at `:root` (or a subtree) to retheme.

## Ship only the classes you use

The full stylesheet holds every utility at every breakpoint: about 280 KB, 31 KB gzipped. An application uses a small part of it. After a build, or as a step before it, write a stylesheet with only the classes your source names and import that file instead:

```bash
npx virtari-utilities-purge src --out src/utilities.css
```

Pass each source file or directory to scan. `--css <file>` reads another copy of the stylesheet, such as `src/virtari/styles/utilities/index.css` in a source install. `--safelist <regular expression>` keeps classes that the scan cannot see; repeat it for more patterns. A class name must appear whole in the source, so a name built by joining strings is not found. The design rules already forbid such names (VDS012).

The same steps are available to a build script:

```js
import { collectFromPaths, purgeUtilities } from "@virtari-packages/utilities/purge";

const { css } = purgeUtilities(fullStylesheet, collectFromPaths(["src"]));
```

## Accessibility & RTL

All components use logical CSS properties (`margin-inline`, `padding-block`, …) and `:dir(rtl)` overrides where logical props cannot express the rule. Layouts flip automatically when the host document sets `dir="rtl"`.

## Links

- [Repository](https://github.com/itstheilya/virtari-ui)
- [Issues](https://github.com/itstheilya/virtari-ui/issues)
- [Changelog](./CHANGELOG.md)

## License

[MIT](./LICENSE) © 2026 Virtari.
