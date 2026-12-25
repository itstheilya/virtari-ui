# @virtari-packages/surface-liquid-glass

Liquid glass mode for Virtari: surfaces separate by liquid glass, on surfaces and controls. Tonal, the default mode, is part of `@virtari-packages/tokens`; every other mode is installed on its own, so an application ships only what it uses.

## Install as source

```bash
npx virtari init --surface liquid-glass   # new project
npx virtari add surface-liquid-glass      # existing project
```

The CLI adds the stylesheet to `styles/index.css`.

## Use as a package

```css
@import "@virtari-packages/core";
@import "@virtari-packages/tokens";
@import "@virtari-packages/surface-liquid-glass";
```

Import it after the tokens, then turn it on at the document root:

```html
<html data-surface-style="liquid-glass">
```

## Draw the glass

The stylesheet alone gives frosted glass: blur, tint and a rim. The liquid part (the page bent at the edges, light that answers a press, a lens that travels between tabs) is drawn by a script. Turn it on once, near the root of the app:

```tsx
"use client";
import { useLiquidGlass } from "@virtari-packages/surface-liquid-glass/effect";

export function Glass() {
  useLiquidGlass();
  return null;
}
```

Without React, call `enableLiquidGlass()`. It returns a function that turns the glass off.

### Liquid glass or Crystal glass

| `mode` | What is drawn |
| --- | --- |
| `liquid` | Liquid glass: every part, live. |
| `crystal` | Crystal glass, for a page that scrolls under a finger. What moves with the finger is live: the selection of tabs and bars, the knob of a switch or slider. What scrolls with the page is drawn as the same real glass once, while the page rests, and then left alone. Bars and menus keep the stylesheet's glass over the browser's own blur. |
| `auto` (default) | `crystal` on touch screens and small machines, `liquid` elsewhere. |

```tsx
useLiquidGlass({ mode: "crystal" });
enableLiquidGlass(null, { mode: "liquid" });
```

`data-vds-liquid-mode="liquid"` or `"crystal"` beside `data-surface-style`, or above it, goes first and may change at any time.

### Good to know

- The script finds Virtari's parts by itself, overlays included. Components need no change.
- The renderer uses WebGL2, so it works in current Chrome, Safari and Firefox, on phones too. It is about 60 kB compressed and is downloaded the first time the mode is on.
- Where WebGL2 is missing, and where the user asks for less transparency or more contrast, the stylesheet's look stays.
- `data-vds-liquid="off"` on an element keeps everything inside it on the stylesheet's look.
- `data-vds-liquid="on"` makes a panel of your own the same glass as a card. Give it its corner with `border-radius`.
- `data-motion="none"` keeps the glass and stops its movement.
- The glass bends a picture the script paints of the page. It knows colors, gradients, images, text and icons. It leaves out images from other sites that do not allow it (CORS), rotated content and CSS filters.

The renderer is adapted from [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) (MIT). See `THIRD_PARTY_NOTICES.md` in the repository.

## License

[MIT](LICENSE)
