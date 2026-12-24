# Virtari Design System — Agent Integration Guide

Reference for an AI coding agent on how to consume the published `@virtari-packages/*` packages in a React project.

> **Read first.** The primary way to use Virtari is as source installed by the CLI (`virtari init`, `virtari add <item>`), described in `docs/source-registry.md`. A project that has a `virtari.json` imports from its local target and must not import `@virtari-packages/*`; this guide then applies only for its token and component conventions. In both modes the design rules in `docs/design-rules.md` are binding, and `virtari check` must pass before work is reported as done.

---

## 1. What this is

A private React + CSS design system published to **GitHub Packages** under the `Virtari-Packages` organization. Independent packages, all under the scope `@virtari-packages/*`; `ai/catalog.json` and `virtari list` hold the current inventory. Every package ships ESM + CJS + CSS.

Three architectural rules that matter for every component:

- **Token-driven.** Every color, radius, spacing, typography value comes from a CSS custom property like `--vds-color-primary-solid` or `--vds-radius-control`. Override the brand primitives and every component reflects it instantly, no rebuild.
- **Logical properties + RTL-safe.** Components use `margin-inline`, `padding-block`, `inset-inline-start` — they flip correctly when the host document sets `dir="rtl"`.
- **Styles live in cascade layers** (components in `@layer design-system.components`). Unlayered consumer CSS wins over every normal Virtari declaration, so `!important` is never needed.

---

## 2. One-time authentication setup

Packages are private. Before any install, create a `.npmrc` (globally or per-project) with a GitHub Personal Access Token that has the `read:packages` scope.

### Generate the token
1. Go to https://github.com/settings/tokens → **Generate new token (classic)**.
2. Scopes: check only **`read:packages`**.
3. Copy the token (starts with `ghp_…`).

### `.npmrc` (global — recommended)
Create or append to `~/.npmrc` (`%USERPROFILE%\.npmrc` on Windows):

```ini
@virtari-packages:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=ghp_YOUR_READ_TOKEN
```

### `.npmrc` (per-project)
Same content, placed at the repo root. **Add `.npmrc` to `.gitignore`** if the token is hard-coded, or use `${GITHUB_TOKEN}` and export the env var instead:

```ini
@virtari-packages:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

### Verify auth works
```bash
npm view @virtari-packages/react-button version
# should print a version like 0.2.0
```

---

## 3. Install

Every package is optional and independent. Always install the three foundations; then add the components you actually use.

```bash
# foundations — always
pnpm add @virtari-packages/tokens @virtari-packages/core @virtari-packages/utilities

# components — pick as needed
pnpm add @virtari-packages/react-button @virtari-packages/react-input @virtari-packages/react-dialog
```

### Peer dependencies
`react` and `react-dom` at `^18` or `^19`. Some packages have optional peers (noted in their own README):

- `react-data-table` optionally uses `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` for column dragging.
- `react-icons` re-exports `@tabler/icons-react` icons. Install `@tabler/icons-react` if importing individual icons.

---

## 4. Bootstrap the app

Do this **once** at the entry file (`main.tsx` / `app/layout.tsx` / whichever is your root). The convention is core → tokens → component styles → utilities. Core declares the cascade layer order, so load it first.

```ts
// src/main.tsx
import "@virtari-packages/core";                    // reset + CSS layer order (first)
import "@virtari-packages/tokens";                  // CSS custom properties

// per-component styles — one import per component you render
import "@virtari-packages/react-button/styles";
import "@virtari-packages/react-input/styles";
import "@virtari-packages/react-dialog/styles";
// …

import "@virtari-packages/utilities";               // utility classes (optional)

// your own theme overrides (always last)
import "./styles/theme.css";
```

### Next.js / App Router
Put the imports in `app/layout.tsx` (server component is fine — these are side-effect CSS imports).

### Vite / CRA
Put them in `src/main.tsx` before rendering `<App />`.

---

## 5. Using components

Every component is a named export. TypeScript types ship inside the package.

```tsx
import { Button } from "@virtari-packages/react-button";
import { Input } from "@virtari-packages/react-input";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  DialogClose,
} from "@virtari-packages/react-dialog";

export function SignIn() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sign in</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Input type="email" placeholder="you@example.com" />
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button color="primary">Submit</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### Conventions applied across every component
- **Variant props** live in `[data-variant]`, sizes in `[data-size]`, state in `[data-state]` / `data-disabled`.
- Compound components (Dialog/Drawer/Select/DropdownMenu/etc.) follow a consistent anatomy: `Root` → `Trigger` → `Content` → slots like `Header`, `Body`, `Footer`.
- Most primitives accept `asChild` (via `Slot` from `@virtari-packages/primitives`) so you can swap the underlying element.

---

### Selector audit rules

- **Anchor selectors to one root class.** Prefer `.vds-button[data-variant="outline"]`, not bare attribute selectors.
- **Use `data-*` only for real styling axes.** Variant, size, tone, orientation, loading, semantic state: yes. One-off presentational quirks: no.
- **Keep selectors shallow.** Root plus at most one descendant in normal cases. If a selector starts encoding ancestry, add an explicit class or state hook instead.
- **Prefer explicit hooks over inferred structure.** If the component can compute a state such as icon-only, emit `data-icon-only` instead of relying on `:has(...)`.
- **Keep the DOM contract stable across render paths.** `asChild` and non-`asChild` branches should emit the same wrappers the CSS expects.

## 6. Theming with tokens

All visual atoms read from `--vds-*` CSS custom properties. Override them at the scope you want.

### App-wide brand change
Brand color is a twelve-step primitive scale per intent, set under a `data-brand` attribute. The semantic roles that components consume (`--vds-color-primary-solid`, `--vds-color-primary-bg`, `--vds-color-primary-text`, ...) are derived from it. Generate the scale with the Color Engine (`docs/color-engine.md`) or start from `packages/tokens/src/brands/_template.css`; do not hand-pick single steps.

```css
/* src/styles/theme.css */
@layer tokens.brand {
  [data-brand="acme"] {
    --vds-color-primary-1:  oklch(0.985 0.005 265);
    /* … steps 2 to 11 from the Color Engine … */
    --vds-color-primary-12: oklch(0.260 0.140 265);
  }
}

:root {
  --vds-font-sans: "Inter", system-ui, sans-serif;
}
```
```html
<html data-brand="acme" data-theme="light">
```

Steps 1 and 2 are canvas, 3 to 5 component fills, 6 to 8 borders, 9 and 10 solid fills, 11 and 12 text. Application code never consumes a numbered step; it consumes the semantic roles.

### Dark mode (switch at runtime)
Dark values ship with the tokens. Switch the attribute; do not redefine colors.
```ts
document.documentElement.dataset.theme = "dark";
```
A brand needs its own dark scale under `[data-brand="acme"][data-theme="dark"], [data-theme="dark"] [data-brand="acme"]` (and the same pair for `dark-oled`), as in the template. A brand scoped to a wrapper needs `data-theme` on that same wrapper, because the semantic roles are resolved where `data-theme` is set.

### Shape, surface and scoped overrides
```html
<html data-radius="soft" data-surface-style="tonal">
```
`data-radius` is `sharp`, `soft`, `round` or `pill`; `data-surface-style` is `bordered`, `tonal` or `elevated`. Any of these attributes can also be set on a wrapper to scope it to one subtree. Portalled content sits outside that wrapper, so set the attribute on the portalled content as well.

### Key token namespaces
- `--vds-color-{intent}-{solid|bg|text}`, `--vds-color-border-{intent}` and `--vds-color-on-{intent}` — intent = primary | success | warning | danger | info | accent
- `--vds-color-bg*` / `--vds-color-surface*` / `--vds-color-text*` / `--vds-color-border*` — semantic layers
- `--vds-space-{0..96}` — spacing scale; prefer the roles `--vds-surface-padding-*`, `--vds-slot-gap`, `--vds-stack-gap`, `--vds-cluster-gap`, `--vds-label-gap`
- `--vds-size-{2xs..3xl}` — component height scale
- `--vds-radius-{control|button|card|dialog|badge|full}` and the other component radius roles
- `--vds-font-{sans|mono}`, `--vds-text-{xs..6xl}`, `--vds-leading-*`, `--vds-font-weight-*`
- `--vds-elevation-{flat|resting|raised|floating|modal}`
- `--vds-z-{base|docked|sticky|banner|overlay|modal|dropdown|popover|toast|tooltip}`

The lookup tables that say which role to use where are in `docs/design-rules.md`.

Full list lives in `@virtari-packages/tokens/dist/tokens.css`.

---

## 7. RTL support

The host document decides direction. All components adapt automatically.

```html
<html lang="fa" dir="rtl">
```

No per-component prop or config needed. If you see any component misbehaving in RTL, it's a bug — file it.

---

## 8. Utility classes (`@virtari-packages/utilities`)

Tailwind-style atomic classes, driven by the same tokens. All use logical properties.

```tsx
<div className="vds-u-flex vds-u-items-center vds-u-gap-3 vds-u-pi-4 vds-u-pb-2">
  <Button>OK</Button>
  <Button variant="outline">Cancel</Button>
</div>
```

Prefixes:
- margin: `vds-u-m-*`, `vds-u-mi-*`, `vds-u-mb-*`, `vds-u-mis-*`, `vds-u-mie-*`, `vds-u-mbs-*`, `vds-u-mbe-*` (all, inline, block, then start/end). `mb` is margin-block, not margin-bottom.
- padding: the same fragments with `p`
- `vds-u-gap-{0..16}` / `vds-u-gap-x-*` / `vds-u-gap-y-*`
- `vds-u-w-*` (inline-size) / `vds-u-h-*` (block-size)
- `vds-u-flex`, `vds-u-grid`, `vds-u-grid-cols-{1..12}`, etc.
- Responsive breakpoint prefixes: `sm:` `md:` `lg:` `xl:` `2xl:` — e.g. `md:vds-u-flex-row`.

---

## 9. Package catalog

This list is not exhaustive and can lag behind the repository. `virtari list`, `ai/catalog.json` and `ai/skills/virtari-design-system/references/index.md` are generated from source and always complete; check them before concluding that a component does not exist.

### Foundations
- `@virtari-packages/tokens` — CSS custom properties (required)
- `@virtari-packages/core` — CSS reset + cascade layer declarations (required)
- `@virtari-packages/utilities` — atomic utility classes
- `@virtari-packages/utils` — internal helpers (auto-installed as a dep)

### Primitives
- `@virtari-packages/react-button`
- `@virtari-packages/react-input`
- `@virtari-packages/react-textarea`
- `@virtari-packages/react-label`
- `@virtari-packages/react-checkbox` — includes `Checkbox`, `CheckboxCard`, `CheckboxField`, `CheckboxGroup`, `PillCheckbox`
- `@virtari-packages/react-radio-group` — includes `PillRadio`, `RadioCard`, `RadioField`, `SegmentedRadio`
- `@virtari-packages/react-switch`
- `@virtari-packages/react-toggle`
- `@virtari-packages/react-select`
- `@virtari-packages/react-slider`
- `@virtari-packages/react-separator`
- `@virtari-packages/react-text` — `Heading`, `Text`
- `@virtari-packages/react-kbd`
- `@virtari-packages/react-icons` — wrapper around Tabler icons
- `@virtari-packages/react-flag` — country flag SVGs
- `@virtari-packages/react-phone-input`
- `@virtari-packages/react-language-picker`
- `@virtari-packages/react-date-picker` — `DatePicker`, `DateRangePicker`, `Calendar`, `DateField`, `TimeField`

### Overlays
- `@virtari-packages/react-dialog`
- `@virtari-packages/react-alert-dialog`
- `@virtari-packages/react-drawer`
- `@virtari-packages/react-popover`
- `@virtari-packages/react-dropdown-menu`
- `@virtari-packages/react-tooltip`
- `@virtari-packages/react-toast`

### Display
- `@virtari-packages/react-avatar`
- `@virtari-packages/react-badge`
- `@virtari-packages/react-chip`
- `@virtari-packages/react-progress`
- `@virtari-packages/react-skeleton`
- `@virtari-packages/react-spinner`
- `@virtari-packages/react-card`

### Layout / navigation
- `@virtari-packages/react-layout` — `Main`, `Section`, `Container`, `Stack`, `Cluster`, `Row`, `Col`, `Grid`, `Center`, and a two-pane split `Sidebar`
- `@virtari-packages/react-scroll-area`
- `@virtari-packages/react-accordion`
- `@virtari-packages/react-collapsible`
- `@virtari-packages/react-tabs`
- `@virtari-packages/react-header`
- `@virtari-packages/react-sidebar`
- `@virtari-packages/react-nav`
- `@virtari-packages/react-bottom-nav` — mobile bottom-tab bar (Material 3 / iOS / Floating / Underline variants)
- `@virtari-packages/react-breadcrumb`

### Data
- `@virtari-packages/react-table` — simple table primitives
- `@virtari-packages/react-data-table` — advanced table (sort/filter/pagination/virtualization/DnD) — builds on TanStack Table

---

## 10. Common pitfalls

1. **Styles not showing up.** Forgot `import "@virtari-packages/tokens"` or `import "@virtari-packages/<name>/styles"`. Every component you render needs its `/styles` entry imported once somewhere.

2. **`401 Unauthorized` on install.** Token missing, expired, or missing `read:packages` scope. Regenerate the token; make sure `.npmrc` exists and points to `https://npm.pkg.github.com`.

3. **Vite dep-scan failures after first install.** Vite sometimes caches a broken dep-scan. Fix with `pnpm exec vite --force` once, then it's fine.

4. **RTL bugs.** Don't use `left`/`right` properties in consumer CSS. Use `inset-inline-start` / `inset-block-end` etc. If a component has a visible RTL glitch, it's a package bug.

5. **Specificity conflicts.** Components live in `@layer design-system.components`. Write your overrides either in a later layer (`@layer app {}`) or outside layers — plain selectors beat every normal layered declaration. Never use `!important`.

6. **Mixing scopes.** The scope is `@virtari-packages` (with the `-packages` suffix). Any import or install using bare `@virtari/*` will fail with `ENOENT` / `404`.

7. **Tree-shaking CSS.** CSS imports are `sideEffects: true`. Don't remove them — your bundler will, and styles will vanish.

---

8. **Overlapping components.** Caused by `position: absolute`, negative margins, fixed heights on text containers or fixed pixel widths. Lay siblings out with `Stack`, `Cluster`, `Row` or `Grid` and a gap; see the layout rules in `docs/design-rules.md`.

9. **Guessed names.** There is no Tailwind parser: `vds-u-gap-[13px]`, `hover:vds-u-flex` and `--vds-space-13` do not exist. `virtari check` reports the closest real name.

---

## 11. Versioning & updates

Every package uses independent semver. Versions bump via Changesets on the source repo. To pull the latest of everything:

```bash
pnpm up "@virtari-packages/*" --latest
```

Check https://github.com/orgs/Virtari-Packages/packages for the current published version of each package.

---

## 12. Useful links

- Repo: https://github.com/itstheilya/virtari-ui
- Published packages: https://github.com/orgs/Virtari-Packages/packages
- Demo app (source): `apps/docs/` in the repo — every component has a live example page
- License: MIT.
