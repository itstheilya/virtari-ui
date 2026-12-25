# @virtari-packages/surface-bordered

Bordered mode for Virtari: surfaces separate by a line. Tonal, the default mode, is part of `@virtari-packages/tokens`; every other mode is installed on its own, so an application ships only what it uses.

## Install as source

```bash
npx virtari init --surface bordered   # new project
npx virtari add surface-bordered      # existing project
```

The CLI adds the stylesheet to `styles/index.css`.

## Use as a package

```css
@import "@virtari-packages/core";
@import "@virtari-packages/tokens";
@import "@virtari-packages/surface-bordered";
```

Import it after the tokens, then turn it on at the document root:

```html
<html data-surface-style="bordered">
```

## License

[MIT](LICENSE)
