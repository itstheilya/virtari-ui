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

## Edge bending

The stylesheet alone gives the blur, the tint and the rim. Bending the page at the edges is an optional script, in Chromium only:

```tsx
import { useLiquidGlass } from "@virtari-packages/surface-liquid-glass/effect";
```

## License

[MIT](LICENSE)
