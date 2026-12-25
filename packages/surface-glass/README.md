# @virtari-packages/surface-glass

Glass mode for Virtari: surfaces separate by a blurred backdrop. Tonal, the default mode, is part of `@virtari-packages/tokens`; every other mode is installed on its own, so an application ships only what it uses.

## Install as source

```bash
npx virtari init --surface glass   # new project
npx virtari add surface-glass      # existing project
```

The CLI adds the stylesheet to `styles/index.css`.

## Use as a package

```css
@import "@virtari-packages/core";
@import "@virtari-packages/tokens";
@import "@virtari-packages/surface-glass";
```

Import it after the tokens, then turn it on at the document root:

```html
<html data-surface-style="glass">
```

## License

[MIT](LICENSE)
