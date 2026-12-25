# @virtari-packages/surface-crystal-glass

Crystal glass for Virtari: liquid glass that is light enough for a long page on a phone. It is a mode of its own. An application that wants liquid glass only does not need this package.

What moves with the finger is live: the selection of tabs and bars, and the knob of a switch or slider. What scrolls with the page is drawn as the same real glass once, while the page rests, and then left alone. Bars and menus keep the stylesheet's glass over the browser's own blur. So nothing is drawn while the page scrolls.

## Install as source

```bash
npx virtari init --surface crystal-glass   # new project
npx virtari add surface-crystal-glass      # existing project
```

It draws with the glass of `@virtari-packages/surface-liquid-glass`, so that package comes with it. The CLI adds both stylesheets to `styles/index.css`, in the right order.

## Use as a package

```css
@import "@virtari-packages/core";
@import "@virtari-packages/tokens";
@import "@virtari-packages/surface-liquid-glass";
@import "@virtari-packages/surface-crystal-glass";
```

```html
<html data-surface-style="liquid-glass">
```

Turn it on once, near the root of the app, in place of `useLiquidGlass()`:

```tsx
"use client";
import { useCrystalGlass } from "@virtari-packages/surface-crystal-glass/effect";

export function Glass() {
  useCrystalGlass();
  return null;
}
```

Without React, call `enableCrystalGlass()`. It returns a function that turns the glass off.

## An app that offers both

Start with liquid glass and let the person choose. Use this hook alone, not both:

```tsx
useCrystalGlass({ mode: "liquid" });
```

```html
<html data-surface-style="liquid-glass" data-vds-liquid-mode="crystal">
```

`data-vds-liquid-mode` is `liquid`, `crystal` or `auto`. It goes before `mode` and may change at any time.

| `mode` | What is drawn |
| --- | --- |
| `crystal` (default) | Crystal glass on every device. |
| `liquid` | Liquid glass, until the attribute says `crystal`. |
| `auto` | Crystal glass on touch screens and small machines, liquid glass elsewhere. |

What the liquid glass package says about WebGL2, reduced transparency, `data-vds-liquid` and `data-motion="none"` holds here as well.

## License

[MIT](LICENSE)
