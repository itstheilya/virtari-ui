## packages/tokens/src/surface-styles.css

```css
@layer tokens {
  /*
   * The surface roles, and tonal, the default mode.
   *
   * A mode decides how a surface separates from what is behind it. Tonal does it
   * by lightness: one neutral step per level, no lines, no resting shadow. Every
   * other mode is a package of its own, so an application only ships the ones it
   * uses: surface-bordered, surface-elevated, surface-glass and
   * surface-liquid-glass. docs/color-system.md has the rules and the contrast.
   *
   * How a mode plugs in: each role below asks for the value of every mode and
   * falls back to tonal. A mode publishes its values as --_vds-<mode>-<role>,
   * which are invalid, and so skipped, wherever that mode is off or not
   * installed. The values are declared again at every theme, mode and tone
   * boundary, so a nested [data-theme] resolves them against its own palette.
   */
  :root {
    --_vds-field-strong: 0;
  }
  :root,
  [data-surface-style] {
    /* Numbers a component may mix with. A mode raises its own to 1. */
    --_vds-surface-elevated: 0;
    --_vds-surface-glass: 0;
    --_vds-surface-liquid: 0;
    --vds-surface-backdrop: none;
    --vds-navigation-backdrop: none;
    --vds-overlay-backdrop: none;
    --vds-surface-rim: 0 0 0 0 transparent;
    /* The share of its fill a control keeps, and what shows through the rest.
       A component mixes them into its own fill and never asks which mode is on:
         background: color-mix(in oklch, <fill> var(--vds-control-fill), transparent); */
    --vds-control-fill: 100%;
    --vds-control-solid-fill: 100%;
    --vds-control-backdrop: none;
    --vds-control-rim: 0 0 0 0 transparent;
  }
  [data-field-tone="strong"] { --_vds-field-strong: 1; }
  [data-field-tone="default"] { --_vds-field-strong: 0; }

  :root, [data-theme], [data-surface-style], [data-field-tone] {
    /* Page background. App shells use this, not --vds-color-bg: elevated and
       glass need a canvas one step away from their surfaces. */
    --vds-canvas-bg: var(--_vds-bordered-canvas-bg, var(--_vds-elevated-canvas-bg, var(--_vds-glass-canvas-bg, var(--_vds-liquid-canvas-bg, var(--vds-color-mode-canvas-tonal)))));
    --vds-surface-bg: var(--_vds-bordered-surface-bg, var(--_vds-elevated-surface-bg, var(--_vds-glass-surface-bg, var(--_vds-liquid-surface-bg, var(--vds-color-mode-surface-tonal)))));
    --vds-navigation-bg: var(--_vds-bordered-navigation-bg, var(--_vds-elevated-navigation-bg, var(--_vds-glass-navigation-bg, var(--_vds-liquid-navigation-bg, var(--vds-color-mode-nav-tonal)))));
    --vds-overlay-bg: var(--_vds-bordered-overlay-bg, var(--_vds-glass-overlay-bg, var(--_vds-liquid-overlay-bg, var(--vds-color-mode-overlay-solid))));
    --vds-surface-border: var(--_vds-bordered-surface-border, var(--_vds-elevated-surface-border, var(--_vds-glass-surface-border, var(--_vds-liquid-surface-border, transparent))));
    --vds-navigation-border: var(--_vds-bordered-navigation-border, var(--_vds-elevated-navigation-border, var(--_vds-glass-navigation-border, var(--_vds-liquid-navigation-border, transparent))));
    --vds-overlay-border: var(--_vds-bordered-overlay-border, var(--_vds-glass-overlay-border, var(--_vds-liquid-overlay-border, var(--vds-color-neutral-a3))));
    --vds-field-rest-bg: var(--_vds-bordered-field-rest-bg, var(--_vds-elevated-field-rest-bg, var(--_vds-glass-field-rest-bg, var(--_vds-liquid-field-rest-bg, var(--vds-color-surface-field)))));
    --vds-field-bg: color-mix(in oklch, var(--vds-color-neutral-a4) calc(var(--_vds-field-strong) * 100%), var(--vds-field-rest-bg));
    /* Fields are quiet at rest: fill only here, a soft border in bordered and on
       liquid glass. The 3:1 boundary arrives with focus, an invalid state, and
       for anyone who asks for more contrast (the prefers-contrast block below). */
    --vds-field-border: var(--_vds-bordered-field-border, var(--_vds-liquid-field-border, transparent));
    --vds-field-border-hover: var(--_vds-bordered-field-border-hover, var(--_vds-liquid-field-border-hover, transparent));
    /* The field someone types in: its 1px edge turns to ink, in the gray of the
       page. No ring and no glow, because the caret already marks the place. */
    --vds-field-focus-border: var(--_vds-liquid-field-focus-border, var(--vds-color-border-input-focus));
    --vds-field-focus-border-error: var(--vds-color-danger-text);
    --vds-field-focus-shadow: var(--_vds-elevated-field-focus-shadow, 0 0 0 0 transparent);
    --vds-field-indicator: var(--_vds-bordered-field-indicator, var(--_vds-liquid-field-indicator, transparent));
    --vds-field-indicator-hover: var(--_vds-bordered-field-indicator-hover, var(--_vds-liquid-field-indicator-hover, transparent));
    /* Overlays float over unknown content, so they keep a shadow in every mode. */
    --vds-surface-shadow: var(--_vds-elevated-surface-shadow, var(--_vds-glass-surface-shadow, var(--_vds-liquid-surface-shadow, 0 0 0 0 transparent)));
    --vds-navigation-shadow: var(--_vds-elevated-navigation-shadow, var(--_vds-glass-navigation-shadow, var(--_vds-liquid-navigation-shadow, 0 0 0 0 transparent)));
    --vds-overlay-shadow: var(--_vds-bordered-overlay-shadow, var(--_vds-elevated-overlay-shadow, var(--_vds-glass-overlay-shadow, var(--_vds-liquid-overlay-shadow,
      0 10px 15px -3px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      0 4px 6px -4px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength)))))));
    --vds-field-shadow: var(--_vds-elevated-field-shadow, 0 0 0 0 transparent);
  }
  /* Quiet decorative boundaries are not a 3:1 guarantee. Honor stronger contrast
     preferences without changing semantic error/selection/focus indicators. */
  @media (prefers-contrast: more) {
    :root, [data-theme], [data-surface-style], [data-field-tone] {
      --vds-surface-border: var(--vds-color-text-muted);
      --vds-navigation-border: var(--vds-color-text-muted);
      --vds-overlay-border: var(--vds-color-text-muted);
      --vds-field-border: var(--vds-color-text-muted);
      --vds-field-border-hover: var(--vds-color-text);
      --vds-field-focus-border: var(--vds-color-text);
      --vds-field-focus-shadow: inset 0 0 0 1px var(--vds-color-text);
      --vds-field-indicator: transparent;
      --vds-field-indicator-hover: transparent;
      --vds-outline-field-border: var(--vds-color-text-muted);
      --vds-outline-field-border-hover: var(--vds-color-text);
    }
  }
  @media (forced-colors: active) {
    :root, [data-theme], [data-surface-style], [data-field-tone] {
      --vds-outline-field-border: ButtonText;
      --vds-outline-field-border-hover: Highlight;
      --vds-surface-border: CanvasText;
      --vds-navigation-border: CanvasText;
      --vds-overlay-border: CanvasText;
      --vds-field-border: ButtonText;
      --vds-field-border-hover: Highlight;
      --vds-field-indicator: transparent;
      --vds-field-indicator-hover: transparent;
    }
  }
}

```

## packages/surface-bordered/src/index.css

```css
@layer tokens {
  /*
   * Bordered: a surface separates by its line. One fill everywhere, quiet neutral-a4 on
   * containers and neutral-a6 on controls. Focus and more contrast bring the 3:1 edge.
   */
  :root, [data-theme] {
    --vds-color-mode-overlay-bordered: var(--vds-color-neutral-1);
  }
  [data-theme="dark"], [data-theme="dark-oled"] {
    --vds-color-mode-overlay-bordered: var(--vds-color-neutral-2);
  }

  /* Empty is on, initial is off: an invalid variable takes the fallback. */
  [data-surface-style] { --_vds-on-bordered: initial; }
  [data-surface-style="bordered"] {
    --_vds-on-bordered: ;
  }

  /* Declared again at every boundary, see tokens/src/surface-styles.css. */
  [data-theme], [data-surface-style], [data-field-tone] {
    --_vds-bordered-canvas-bg: var(--_vds-on-bordered) var(--vds-color-bg);
    --_vds-bordered-surface-bg: var(--_vds-on-bordered) var(--vds-color-bg);
    --_vds-bordered-navigation-bg: var(--_vds-on-bordered) var(--vds-color-bg);
    --_vds-bordered-overlay-bg: var(--_vds-on-bordered) var(--vds-color-mode-overlay-bordered);
    --_vds-bordered-surface-border: var(--_vds-on-bordered) var(--vds-color-neutral-a4);
    --_vds-bordered-navigation-border: var(--_vds-on-bordered) var(--vds-color-neutral-a4);
    --_vds-bordered-overlay-border: var(--_vds-on-bordered) var(--vds-color-neutral-a4);
    --_vds-bordered-field-rest-bg: var(--_vds-on-bordered) var(--vds-color-bg);
    --_vds-bordered-field-border: var(--_vds-on-bordered) var(--vds-color-neutral-a6);
    --_vds-bordered-field-border-hover: var(--_vds-on-bordered) var(--vds-color-neutral-a8);
    --_vds-bordered-field-indicator: var(--_vds-on-bordered) transparent;
    --_vds-bordered-field-indicator-hover: var(--_vds-on-bordered) transparent;
    --_vds-bordered-overlay-shadow: var(--_vds-on-bordered)
      0 4px 6px -1px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      0 2px 4px -2px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength)));
  }
}

```

## packages/surface-elevated/src/index.css

```css
@layer tokens {
  /*
   * Elevated: a surface separates by its shadow. The light canvas is one step
   * darker than the cards on it; dark lifts the surface instead.
   */
  :root, [data-theme] {
    --vds-color-mode-canvas-elevated: var(--vds-color-neutral-2);
    --vds-color-mode-surface-elevated: var(--vds-color-neutral-1);
    /* A field sits on a step 1 card, so it needs its own tone: neutral-a3
       lands on step 3 there and stays visible on the step 2 canvas too. */
    --vds-color-mode-field-elevated: var(--vds-color-neutral-a3);
    --vds-color-mode-elevated-highlight: transparent;
    --vds-color-mode-elevated-outline: transparent;
  }
  [data-theme="dark"], [data-theme="dark-oled"] {
    --vds-color-mode-canvas-elevated: var(--vds-color-neutral-1);
    --vds-color-mode-surface-elevated: var(--vds-color-neutral-3);
    --vds-color-mode-field-elevated: var(--vds-color-neutral-2);
    --vds-color-mode-elevated-highlight: oklch(1 0 0 / 0.06);
  }
  /* Shadows vanish on pure black, so elevated surfaces get a hairline. */
  [data-theme="dark-oled"] { --vds-color-mode-elevated-outline: var(--vds-color-white-a2); }

  /* Empty is on, initial is off: an invalid variable takes the fallback. */
  [data-surface-style] { --_vds-on-elevated: initial; }
  [data-surface-style="elevated"] {
    --_vds-on-elevated: ;
    --_vds-surface-elevated: 1;
  }

  /* Declared again at every boundary, see tokens/src/surface-styles.css. */
  [data-theme], [data-surface-style], [data-field-tone] {
    --_vds-elevated-canvas-bg: var(--_vds-on-elevated) var(--vds-color-mode-canvas-elevated);
    --_vds-elevated-surface-bg: var(--_vds-on-elevated) var(--vds-color-mode-surface-elevated);
    --_vds-elevated-navigation-bg: var(--_vds-on-elevated) var(--vds-color-mode-surface-elevated);
    --_vds-elevated-surface-border: var(--_vds-on-elevated) var(--vds-color-mode-elevated-outline);
    --_vds-elevated-navigation-border: var(--_vds-on-elevated) var(--vds-color-mode-elevated-outline);
    --_vds-elevated-field-rest-bg: var(--_vds-on-elevated) var(--vds-color-mode-field-elevated);
    --_vds-elevated-surface-shadow: var(--_vds-on-elevated)
      0 1px 3px 0 oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      0 1px 2px -1px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      inset 0 1px 0 0 var(--vds-color-mode-elevated-highlight);
    --_vds-elevated-navigation-shadow: var(--_vds-on-elevated)
      0 1px 2px 0 oklch(var(--vds-shadow-ink) / calc(0.05 * var(--vds-shadow-strength))),
      inset 0 1px 0 0 var(--vds-color-mode-elevated-highlight);
    --_vds-elevated-overlay-shadow: var(--_vds-on-elevated)
      0 10px 15px -3px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      0 4px 6px -4px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      inset 0 1px 0 0 var(--vds-color-mode-elevated-highlight);
    --_vds-elevated-field-shadow: var(--_vds-on-elevated) 0 1px 2px 0 oklch(var(--vds-shadow-ink) / calc(0.05 * var(--vds-shadow-strength)));
    --_vds-elevated-field-focus-shadow: var(--_vds-on-elevated) 0 2px 6px -1px oklch(var(--vds-shadow-ink) / calc(0.12 * var(--vds-shadow-strength)));
  }
}

```

## packages/surface-glass/src/index.css

```css
@layer tokens {
  /*
   * Glass: a surface separates by blur. Translucent neutral over the app
   * backdrop, 72% on surfaces and 82% on overlays.
   */
  /* Opacity floors are computed, not chosen by eye (docs/color-system.md): 72%
     keeps primary text at 4.5:1 over any backdrop, 82% keeps secondary text there
     too, 66% is the lowest fill that still holds primary text. */
  :root, [data-theme] {
    --vds-color-mode-canvas-glass: var(--vds-color-neutral-2);
    --vds-color-glass: color-mix(in oklch, var(--vds-color-neutral-1) 72%, transparent);
    --vds-color-glass-thick: color-mix(in oklch, var(--vds-color-neutral-1) 82%, transparent);
    --vds-color-glass-rim: var(--vds-color-white-a10);
  }
  [data-theme="dark"], [data-theme="dark-oled"] {
    --vds-color-mode-canvas-glass: var(--vds-color-neutral-1);
    --vds-color-glass: color-mix(in oklch, var(--vds-color-neutral-2) 72%, transparent);
    --vds-color-glass-thick: color-mix(in oklch, var(--vds-color-neutral-2) 82%, transparent);
    --vds-color-glass-rim: var(--vds-color-white-a2);
  }
  /* Compresses whatever is behind glass towards the theme's own lightness, so
     text on it keeps its contrast over any content. */
  :root, [data-theme] { --vds-glass-tone: contrast(0.35) brightness(1.4); }
  [data-theme="dark"], [data-theme="dark-oled"] { --vds-glass-tone: contrast(0.35) brightness(0.3); }

  /* Empty is on, initial is off: an invalid variable takes the fallback. */
  [data-surface-style] { --_vds-on-glass: initial; }
  [data-surface-style="glass"] {
    --_vds-on-glass: ;
    --_vds-surface-glass: 1;
    /* Fields are never blurred themselves; they sit on a surface that is. */
    --vds-surface-backdrop: blur(20px) saturate(1.6) var(--vds-glass-tone);
    --vds-navigation-backdrop: blur(20px) saturate(1.6) var(--vds-glass-tone);
    --vds-overlay-backdrop: blur(24px) saturate(1.6) var(--vds-glass-tone);
    --vds-surface-rim:
      inset 0 1px 0 0 var(--vds-color-glass-rim),
      inset 0 0 0 1px var(--vds-color-white-a2);
  }

  /* Declared again at every boundary, see tokens/src/surface-styles.css. */
  [data-theme], [data-surface-style], [data-field-tone] {
    --_vds-glass-canvas-bg: var(--_vds-on-glass) var(--vds-color-mode-canvas-glass);
    --_vds-glass-surface-bg: var(--_vds-on-glass) var(--vds-color-glass);
    --_vds-glass-navigation-bg: var(--_vds-on-glass) var(--vds-color-glass);
    --_vds-glass-overlay-bg: var(--_vds-on-glass) var(--vds-color-glass-thick);
    --_vds-glass-surface-border: var(--_vds-on-glass) var(--vds-color-neutral-a3);
    --_vds-glass-navigation-border: var(--_vds-on-glass) var(--vds-color-neutral-a3);
    --_vds-glass-field-rest-bg: var(--_vds-on-glass) var(--vds-color-neutral-a3);
    --_vds-glass-surface-shadow: var(--_vds-on-glass)
      0 6px 16px -4px oklch(var(--vds-shadow-ink) / calc(0.08 * var(--vds-shadow-strength))),
      inset 0 1px 0 0 var(--vds-color-glass-rim);
    --_vds-glass-navigation-shadow: var(--_vds-on-glass)
      0 6px 16px -4px oklch(var(--vds-shadow-ink) / calc(0.08 * var(--vds-shadow-strength)));
    --_vds-glass-overlay-shadow: var(--_vds-on-glass)
      0 10px 15px -3px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      0 4px 6px -4px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      inset 0 1px 0 0 var(--vds-color-glass-rim);
  }

  /* Glass needs a real backdrop blur and a user who wants transparency. Without
     either, this mode takes the tonal values with a container border, which keeps
     every contrast guarantee. */
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    [data-surface-style] { --_vds-on-glass-solid: initial; }
    [data-surface-style="glass"] {
      --_vds-on-glass: initial;
      --_vds-on-glass-solid: ;
      --_vds-surface-glass: 0;
      --vds-surface-backdrop: none;
      --vds-navigation-backdrop: none;
      --vds-overlay-backdrop: none;
      --vds-surface-rim: 0 0 0 0 transparent;
    }
    [data-theme], [data-surface-style], [data-field-tone] {
      --_vds-glass-surface-border: var(--_vds-on-glass-solid) var(--vds-color-neutral-a5);
      --_vds-glass-navigation-border: var(--_vds-on-glass-solid) var(--vds-color-neutral-a5);
      --_vds-glass-overlay-border: var(--_vds-on-glass-solid) var(--vds-color-neutral-a5);
    }
  }
  @media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
    [data-surface-style] { --_vds-on-glass-solid: initial; }
    [data-surface-style="glass"] {
      --_vds-on-glass: initial;
      --_vds-on-glass-solid: ;
      --_vds-surface-glass: 0;
      --vds-surface-backdrop: none;
      --vds-navigation-backdrop: none;
      --vds-overlay-backdrop: none;
      --vds-surface-rim: 0 0 0 0 transparent;
    }
    [data-theme], [data-surface-style], [data-field-tone] {
      --_vds-glass-surface-border: var(--_vds-on-glass-solid) var(--vds-color-neutral-a5);
      --_vds-glass-navigation-border: var(--_vds-on-glass-solid) var(--vds-color-neutral-a5);
      --_vds-glass-overlay-border: var(--_vds-on-glass-solid) var(--vds-color-neutral-a5);
    }
  }
}

```

## packages/surface-liquid-glass/src/index.css

```css
/* Two parts below go into Virtari's `tokens` layer. Its place among the layers is said here too,
   in case this sheet is read before the tokens. */
@layer reset, tokens, base, components, design-system, utilities;

/* ── The mode ── */
@layer tokens {
  /*
   * Liquid glass: everything is glass. Navigation and overlays hold 66% of their
   * fill, surfaces 72%, and controls let the backdrop through as well.
   */
  /* Opacity floors are computed, not chosen by eye (docs/color-system.md): 72%
     keeps primary text at 4.5:1 over any backdrop, 82% keeps secondary text there
     too, 66% is the lowest fill that still holds primary text. */
  :root, [data-theme] {
    --vds-color-mode-canvas-glass: var(--vds-color-neutral-2);
    --vds-color-glass: color-mix(in oklch, var(--vds-color-neutral-1) 72%, transparent);
    --vds-color-glass-liquid: color-mix(in oklch, var(--vds-color-neutral-1) 66%, transparent);
    --vds-color-glass-clear: color-mix(in oklch, var(--vds-color-neutral-1) 25%, transparent);
    --vds-color-glass-rim: var(--vds-color-white-a10);
    --vds-color-glass-dim: oklch(0 0 0 / 0.45);
  }
  [data-theme="dark"], [data-theme="dark-oled"] {
    --vds-color-mode-canvas-glass: var(--vds-color-neutral-1);
    --vds-color-glass: color-mix(in oklch, var(--vds-color-neutral-2) 72%, transparent);
    --vds-color-glass-liquid: color-mix(in oklch, var(--vds-color-neutral-2) 66%, transparent);
    --vds-color-glass-clear: color-mix(in oklch, var(--vds-color-neutral-2) 25%, transparent);
    --vds-color-glass-rim: var(--vds-color-white-a2);
  }
  /* Compresses whatever is behind glass towards the theme's own lightness, so
     text on it keeps its contrast over any content. */
  :root, [data-theme] { --_vds-liquid-tone: contrast(0.22) brightness(1.7); --_vds-rim-light: 0.9; }
  [data-theme="dark"], [data-theme="dark-oled"] { --_vds-liquid-tone: contrast(0.35) brightness(0.3); --_vds-rim-light: 0.38; --_vds-glass-dye-l: 0.32; }

  /* What is selected on glass. A piece of glass says its own tone, so its pill follows it at once. */
  :root, [data-theme], [data-vds-glass-tone="light"] {
    --vds-glass-selected: rgb(255 255 255 / 0.94);
    --vds-glass-selected-shadow: 0 0 0 0.5px rgb(30 20 70 / 0.12), 0 1px 2px rgb(30 20 70 / 0.16), 0 3px 8px -2px rgb(30 20 70 / 0.22);
    --vds-glass-selected-ink: var(--vds-color-primary-text);
  }
  [data-theme="dark"], [data-theme="dark-oled"], [data-vds-glass-tone="dark"] {
    --vds-glass-selected: rgb(112 111 122 / 0.88);
    --vds-glass-selected-shadow: inset 0 0.5px 0 rgb(255 255 255 / 0.3), 0 1px 3px rgb(0 0 0 / 0.5);
    --vds-glass-selected-ink: color-mix(in oklch, var(--vds-color-primary-text) 12%, white);
  }

  /* Empty is on, initial is off: an invalid variable takes the fallback. */
  [data-surface-style] { --_vds-on-liquid: initial; }
  [data-surface-style="liquid-glass"] {
    --_vds-on-liquid: ;
    --_vds-surface-liquid: 1;
    /* Controls are glass too. A surface that is blurred itself sets
       --vds-control-backdrop: none for its content, because blur inside blur
       costs a lot and shows nothing. */
    --vds-control-fill: 55%;
    --vds-control-solid-fill: 86%;
    --vds-control-backdrop: blur(6px) saturate(2) var(--_vds-liquid-tone);
    --vds-control-rim:
      inset 1px 1px 0.5px -0.5px rgb(255 255 255 / var(--_vds-rim-light)),
      inset -1px -1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.6)),
      inset 0 0 8px 0 rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.2)),
      0 1px 3px 0 rgb(0 0 0 / 0.1);
    --vds-surface-backdrop: blur(16px) saturate(1.8) var(--_vds-liquid-tone);
    --vds-navigation-backdrop: blur(20px) saturate(1.8) var(--_vds-liquid-tone);
    --vds-overlay-backdrop: blur(20px) saturate(1.8) var(--_vds-liquid-tone);
    --vds-surface-rim:
      inset 0 1px 0 0 var(--vds-color-glass-rim),
      inset 0 0 0 1px var(--vds-color-white-a2);
  }

  /* Declared again at every boundary, see tokens/src/surface-styles.css. */
  [data-theme], [data-surface-style], [data-field-tone] {
    --_vds-liquid-canvas-bg: var(--_vds-on-liquid) var(--vds-color-mode-canvas-glass);
    --_vds-liquid-surface-bg: var(--_vds-on-liquid) var(--vds-color-glass);
    --_vds-liquid-navigation-bg: var(--_vds-on-liquid) var(--vds-color-glass-liquid);
    --_vds-liquid-overlay-bg: var(--_vds-on-liquid) var(--vds-color-glass-liquid);
    --_vds-liquid-surface-border: var(--_vds-on-liquid) var(--vds-color-neutral-a3);
    --_vds-liquid-navigation-border: var(--_vds-on-liquid) var(--vds-color-neutral-a3);
    --_vds-liquid-field-rest-bg: var(--_vds-on-liquid) var(--vds-color-glass);
    --_vds-liquid-field-border: var(--_vds-on-liquid) color-mix(in oklch, var(--vds-color-text-muted) 55%, var(--vds-color-border-interactive));
    --_vds-liquid-field-border-hover: var(--_vds-on-liquid) var(--vds-color-text-muted);
    --_vds-liquid-field-focus-border: var(--_vds-on-liquid) var(--vds-color-text);
    --_vds-liquid-field-indicator: var(--_vds-on-liquid) transparent;
    --_vds-liquid-field-indicator-hover: var(--_vds-on-liquid) transparent;
    --_vds-liquid-surface-shadow: var(--_vds-on-liquid)
      0 6px 16px -4px oklch(var(--vds-shadow-ink) / calc(0.08 * var(--vds-shadow-strength))),
      inset 1px 1px 0.5px -0.5px rgb(255 255 255 / var(--_vds-rim-light)),
      inset -1px -1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.6)),
      inset 0 0 8px 0 rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.2));
    /* A bar runs from edge to edge of the screen: light on its rim would be an outline round the page. */
    --_vds-liquid-navigation-shadow: var(--_vds-on-liquid)
      0 12px 32px -8px oklch(var(--vds-shadow-ink) / calc(0.14 * var(--vds-shadow-strength)));
    --_vds-liquid-overlay-shadow: var(--_vds-on-liquid)
      0 20px 25px -5px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      0 8px 10px -6px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength))),
      inset 1px 1px 0.5px -0.5px rgb(255 255 255 / var(--_vds-rim-light)),
      inset -1px -1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.6)),
      inset 0 0 8px 0 rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.2)),
      inset 0 1px 0 0 var(--vds-color-glass-rim);
  }

  /* Glass needs a real backdrop blur and a user who wants transparency. Without
     either, this mode takes the tonal values with a container border, which keeps
     every contrast guarantee. */
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    [data-surface-style] { --_vds-on-liquid-solid: initial; }
    [data-surface-style="liquid-glass"] {
      --_vds-on-liquid: initial;
      --_vds-on-liquid-solid: ;
      --_vds-surface-liquid: 0;
      --vds-control-fill: 100%;
      --vds-control-solid-fill: 100%;
      --vds-control-backdrop: none;
      --vds-control-rim: 0 0 0 0 transparent;
      --vds-surface-backdrop: none;
      --vds-navigation-backdrop: none;
      --vds-overlay-backdrop: none;
      --vds-surface-rim: 0 0 0 0 transparent;
    }
    [data-theme], [data-surface-style], [data-field-tone] {
      --_vds-liquid-surface-border: var(--_vds-on-liquid-solid) var(--vds-color-neutral-a5);
      --_vds-liquid-navigation-border: var(--_vds-on-liquid-solid) var(--vds-color-neutral-a5);
      --_vds-liquid-overlay-border: var(--_vds-on-liquid-solid) var(--vds-color-neutral-a5);
    }
  }
  @media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
    [data-surface-style] { --_vds-on-liquid-solid: initial; }
    [data-surface-style="liquid-glass"] {
      --_vds-on-liquid: initial;
      --_vds-on-liquid-solid: ;
      --_vds-surface-liquid: 0;
      --vds-control-fill: 100%;
      --vds-control-solid-fill: 100%;
      --vds-control-backdrop: none;
      --vds-control-rim: 0 0 0 0 transparent;
      --vds-surface-backdrop: none;
      --vds-navigation-backdrop: none;
      --vds-overlay-backdrop: none;
      --vds-surface-rim: 0 0 0 0 transparent;
    }
    [data-theme], [data-surface-style], [data-field-tone] {
      --_vds-liquid-surface-border: var(--_vds-on-liquid-solid) var(--vds-color-neutral-a5);
      --_vds-liquid-navigation-border: var(--_vds-on-liquid-solid) var(--vds-color-neutral-a5);
      --_vds-liquid-overlay-border: var(--_vds-on-liquid-solid) var(--vds-color-neutral-a5);
    }
  }
}

/* ── What the glass renderer needs from the page ──────────────────────────────────────────────
   Unlayered on purpose: once a part's glass has been drawn, it must win over the part's own
   fill, border color, shadow and blur. */

/* A state may color the glass of the part it is on, and of that part only. */
@property --vds-glass-dye {
  syntax: "*";
  inherits: false;
}
/* The same for the tint of clear glass: a color in place of white or black. */
@property --vds-glass-tint {
  syntax: "*";
  inherits: false;
}

/* ── Shape ────────────────────────────────────────────────────────────────────────────────────
   Liquid glass is round: capsule controls and tracks, 28px cards and dialogs, 24px menus. A
   `data-radius` on the root or anywhere above keeps what it says. */
[data-surface-style="liquid-glass"]:not([data-radius], [data-radius] *) {
  --vds-radius-button: var(--vds-radius-full);
  --vds-radius-button-group: var(--vds-radius-full);
  --vds-radius-action: var(--vds-radius-full);
  --vds-radius-control-action: var(--vds-radius-full);
  --vds-radius-copy-button: var(--vds-radius-full);
  --vds-radius-toggle: var(--vds-radius-full);
  --vds-radius-pagination-button: var(--vds-radius-full);
  --vds-radius-toast-action: var(--vds-radius-full);
  --vds-radius-tabs-trigger: var(--vds-radius-full);
  --vds-radius-segmented: var(--vds-radius-full);
  --vds-radius-input: var(--vds-radius-full);
  --vds-radius-date-field: var(--vds-radius-full);
  --vds-radius-control: var(--vds-radius-7);
  --vds-radius-textarea: var(--vds-radius-7);
  --vds-radius-surface: var(--vds-radius-7);
  --vds-radius-select-content: var(--vds-radius-7);
  --vds-radius-date-content: var(--vds-radius-7);
  --vds-radius-command: var(--vds-radius-7);
  --vds-radius-card: 1.75rem;
  --vds-radius-checkbox-card: 1.75rem;
  --vds-radius-radio-card: 1.75rem;
  --vds-radius-color-picker: 1.75rem;
  --vds-radius-file-upload-dropzone: 1.75rem;
  --vds-radius-toast: 1.75rem;
  --vds-radius-bottom-nav: var(--vds-radius-full);
  --vds-radius-dialog: 1.75rem;
  --vds-radius-alert-dialog: 1.75rem;
  --vds-radius-drawer: 1.75rem;
  --vds-radius-alert: var(--vds-radius-7);
  --vds-radius-nav-item: var(--vds-radius-full);
}

/* ── Before the glass ─────────────────────────────────────────────────────────────────────────
   The CSS look, shown until the first frame and where the glass cannot be drawn. A field has a
   translucent fill there and no blur of its own, so a strong color behind it came through as it
   was. It takes the controls' blur (none in every other mode). */
:is(.vds-input:not(:is(.vds-input-group, .vds-number-input, .vds-otp-input, .vds-color-picker) *), .vds-textarea, .vds-number-input, .vds-tag-input):not([data-vds-glass-ready]) {
  -webkit-backdrop-filter: var(--vds-control-backdrop, none);
  backdrop-filter: var(--vds-control-backdrop, none);
}

/* With reduced transparency or more contrast this mode takes the tonal look. That
   look is made for a plain page: its fields and clear buttons are see-through. A page made for
   glass has color behind them, so here they are filled. */
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  [data-surface-style="liquid-glass"],
  [data-surface-style="liquid-glass"] [data-theme] {
    --vds-field-bg: var(--vds-color-neutral-3);
  }
  [data-surface-style="liquid-glass"] .vds-button[data-variant="outline"]:not(:hover, :active) {
    --button-bg: var(--vds-color-surface);
  }
}
/* Forced colors take every fill: a bar or a track that was only a fill keeps a line. */
@media (forced-colors: active) {
  [data-surface-style="liquid-glass"] :is(.vds-bottom-nav, .vds-tabs-list[data-variant="segmented"], .vds-segmented-radio) {
    outline: 1px solid CanvasText;
    outline-offset: -1px;
  }
}

/* ── Hosts ────────────────────────────────────────────────────────────────────────────────────
   The canvas lies in its host, under the content. `static`, `open` and `beside` are written by
   layer.ts when the glass is made, before its first frame. */
[data-vds-glass]:not([data-vds-glass~="beside"]),
[data-vds-glass-mount] {
  isolation: isolate;
}
[data-vds-glass~="static"] {
  position: relative;
}
/* While a box that scrolls is asked how far its own content reaches. */
[data-vds-glass-measure] canvas[data-vds-glass-canvas] {
  display: none !important;
}
/* A clip that only rounded the corners would cut the rim and the shadow of the glass. The part
   keeps the least size the clip gave it. */
[data-vds-glass~="open"] {
  overflow: visible !important;
}
@layer tokens {
  [data-vds-glass~="open"] {
    min-inline-size: 0;
    min-block-size: 0;
  }
}
/* A solid button is painted in its own color: all of it, not the share the CSS look lets through. */
.vds-button[data-vds-glass] {
  --vds-control-solid-fill: 100%;
}

[data-vds-glass-ready] {
  background-color: transparent !important;
  border-color: transparent !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
/* The shadow of glass is the renderer's, or `--vds-glass-cast` where the part casts it in CSS.
   A focus ring drawn as a shadow stays. */
[data-vds-glass-ready]:not(:focus-visible) {
  box-shadow: var(--vds-glass-cast, 0 0 0 0 transparent) !important;
}
[data-vds-glass-ready] > .vds-button-light { display: none; }
/* A list that fills the glass it lies in has no surface of its own there. */
[data-vds-glass-ready] .vds-command:not([data-vds-glass-ready]) {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
/* Glass that lies inside its host's border (the host scrolls or clips): the border is the line round it. */
[data-vds-glass-ready][data-vds-glass~="inside"] {
  border-color: rgb(0 0 0 / 0.1) !important;
}
[data-vds-glass-ready][data-vds-glass~="inside"][data-vds-glass-tone="dark"] {
  border-color: rgb(255 255 255 / 0.14) !important;
}

/* What opens over the page casts its shadow in CSS, under the glass (the pane's own). A card's is drawn with its glass. */
:is(.vds-popover-content, .vds-dropdown-menu-content, .vds-select-content, .vds-combobox-content, .vds-command, .vds-date-picker-content, .vds-date-range-picker-content, .vds-time-field-picker-content, .vds-nav__submenu, .vds-nav__mega, .vds-toast)[data-vds-glass] {
  --vds-glass-cast: 0 16.5px 36px rgb(0 0 0 / 0.08), 0 26.4px 55.9px rgb(0 0 0 / 0.08);
}
:is(.vds-dialog-content, .vds-drawer-content)[data-vds-glass] {
  --vds-glass-cast: 0 16.5px 36px rgb(0 0 0 / 0.08), 0 28px 70px rgb(0 0 0 / 0.16);
}

/* ── Text on glass ────────────────────────────────────────────────────────────────────────────
   Glass shows what is behind it, toned towards white or black but never flat. Muted text and
   placeholders are drawn nearer the text color there, so they hold 4.5:1 over a strong color. */
[data-vds-glass-tone] {
  --vds-color-text: var(--vds-color-neutral-12);
  --vds-color-text-muted: color-mix(in oklch, var(--vds-color-neutral-12) 88%, transparent);
  --vds-color-text-subtle: var(--vds-color-text-muted);
  --vds-color-text-placeholder: var(--vds-color-text-muted);
  --vds-color-icon: var(--vds-color-text);
  --vds-color-icon-muted: var(--vds-color-text-muted);
  --vds-color-icon-subtle: var(--vds-color-text-muted);
}
/* The page behind is the other tone, and the glass has taken it: so does everything written on it. */
[data-vds-glass-flip][data-vds-glass-tone="dark"] {
  --vds-color-text: oklch(0.96 0 0);
  --vds-color-text-muted: oklch(0.96 0 0 / 0.88);
  --vds-color-text-disabled: oklch(0.96 0 0 / 0.5);
  color: var(--vds-color-text);
}
[data-vds-glass-flip][data-vds-glass-tone="light"] {
  --vds-color-text: oklch(0.2 0 0);
  --vds-color-text-muted: oklch(0.2 0 0 / 0.88);
  --vds-color-text-disabled: oklch(0.2 0 0 / 0.5);
  color: var(--vds-color-text);
}

/* An accordion names its colors on the list: an item of glass reads them again for its own tone. */
.vds-accordion-item[data-vds-glass-tone] {
  --accordion-text: var(--vds-color-text);
  --accordion-text-hover: var(--vds-color-text);
  --accordion-color-text: var(--vds-color-text);
  --accordion-color-text-hover: var(--vds-color-text);
  --accordion-color-text-muted: var(--vds-color-text-muted);
  --accordion-icon-color: var(--vds-color-text-muted);
}

/* A clear button keeps the hue of its color in its label, at a lightness that reads over whatever
   is behind the glass: as dark as the text on light glass, as light on dark glass. */
.vds-button[data-vds-glass-tone="light"]:not([data-variant="solid"]),
.vds-button-group[data-vds-glass-tone="light"] > .vds-button:not([data-variant="solid"]) {
  --vds-glass-ink: oklch(from var(--button-color-text) min(l, 0.29) c h);
}
.vds-button[data-vds-glass-tone="dark"]:not([data-variant="solid"]),
.vds-button-group[data-vds-glass-tone="dark"] > .vds-button:not([data-variant="solid"]) {
  --vds-glass-ink: oklch(from var(--button-color-text) max(l, 0.88) min(c, 0.11) h);
}
.vds-button[data-vds-glass-tone]:not([data-variant="solid"]),
.vds-button-group[data-vds-glass-tone] > .vds-button:not([data-variant="solid"]) {
  --button-text: var(--vds-glass-ink, var(--vds-color-text));
  --button-text-hover: var(--button-text);
  --button-text-active: var(--button-text);
}

/* ── States ──
   A border under the glass is not seen, so a state that was a border color is an outline or a
   color in the glass. */
:is(.vds-input, .vds-textarea, .vds-select-trigger, .vds-combobox-trigger, .vds-number-input, .vds-tag-input)[data-vds-glass-ready]:is([aria-invalid="true"], [data-invalid]):not(button:focus-visible) {
  outline: 1.5px solid var(--vds-color-danger-9);
  outline-offset: -1.5px;
}
:is(.vds-input, .vds-textarea, .vds-number-input, .vds-tag-input)[data-vds-glass-ready]:focus-within {
  outline: 1px solid var(--vds-field-focus-border);
  outline-offset: -1px;
}
/* ── Selected ─────────────────────────────────────────────────────────────────────────────────
   Glass shows the page, so a faint shade is not a state. On a track of glass the selection is a
   raised, nearly opaque part lighter than the track, and the other labels are quieter. A part that
   stands alone is filled with the accent. Never glass on glass. Measured by
   scripts/check-glass-selected.mjs. */
[data-surface-style="liquid-glass"] :is(.vds-pill-radio-item, .vds-pill-checkbox-item) {
  --vds-control-fill: 80%;
}
[data-surface-style="liquid-glass"] :is(.vds-pill-radio-item, .vds-pill-checkbox-item)[data-state="checked"] {
  background-color: var(--vds-color-primary-solid);
  border-color: transparent;
  color: var(--vds-color-on-primary);
}
[data-surface-style="liquid-glass"] .vds-nav:not([data-variant="underline"]) .vds-nav__link[aria-current="page"] {
  --item-icon-color-current: var(--vds-color-on-primary);
  background-color: var(--vds-color-primary-solid);
  color: var(--vds-color-on-primary);
}
[data-surface-style="liquid-glass"] .vds-nav:not([data-variant="underline"]) .vds-nav__link[aria-current="page"] :is(.vds-nav__kbd, .vds-kbd, .vds-badge, .vds-badge-label) {
  color: inherit;
}
[data-surface-style="liquid-glass"] .vds-nav:not([data-variant="underline"]) .vds-nav__link[aria-current="page"] .vds-badge {
  background-color: rgb(0 0 0 / 0.2);
}
[data-surface-style="liquid-glass"] .vds-pagination {
  --vds-pagination-button-bg-active: var(--vds-color-primary-solid);
  --vds-pagination-button-color-active: var(--vds-color-on-primary);
}
/* The highlight slides to its page: the number takes the color made for it once it is there, at once,
   because a color halfway is lost on it. */
[data-surface-style="liquid-glass"] .vds-pagination-pages[data-measured] .vds-pagination-page-button[data-active] {
  transition: color 0s linear calc(var(--vds-spring-settle-duration, 350ms) * 0.22);
}
[data-surface-style="liquid-glass"] :is(.vds-tabs-list[data-variant="soft"], .vds-bottom-nav[data-variant="material"]) {
  --vds-control-fill: 100%;
}
[data-surface-style="liquid-glass"] :is(.vds-select-item[data-state="checked"], .vds-combobox-item[aria-selected="true"]) {
  color: var(--vds-color-primary-text);
}
[data-surface-style="liquid-glass"] .vds-segmented-radio {
  --segmented-item-color: color-mix(in oklch, var(--vds-color-text) 78%, transparent);
  --segmented-item-checked-shadow: var(--vds-glass-selected-shadow);
}
[data-surface-style="liquid-glass"] .vds-segmented-radio-item[data-state="checked"]::before {
  background-color: var(--vds-glass-selected);
}
[data-surface-style="liquid-glass"] .vds-tabs-list[data-variant="soft"] {
  --tabs-indicator-color: var(--vds-color-primary-container);
}
[data-surface-style="liquid-glass"] .vds-tabs-list[data-variant="ghost"] .vds-tabs-trigger {
  --tabs-trigger-bg-active: var(--vds-color-neutral-a4);
}
[data-surface-style="liquid-glass"] .vds-bottom-nav .vds-bottom-nav__item {
  --item-color-active: var(--vds-glass-selected-ink);
}
/* The fill lies on the glass, under the label. */
.vds-toggle[data-state="on"][data-vds-glass] {
  color: var(--vds-color-on-primary);
}
:is(.vds-toggle[data-state="on"], .vds-checkbox-card:has([data-state="checked"]), .vds-radio-card:has([data-state="checked"]))[data-vds-glass]::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background-color: var(--vds-color-primary-solid);
  pointer-events: none;
}
:is(.vds-checkbox-card, .vds-radio-card):has([data-state="checked"])[data-vds-glass] {
  outline: 1.5px solid var(--vds-color-primary-9);
  outline-offset: -1.5px;
}
:is(.vds-checkbox-card, .vds-radio-card):has([data-state="checked"])[data-vds-glass]::before {
  opacity: 0.16;
}
/* A soft button is dyed lightly in its color: the tint of its glass, pale on a light page and deep
   on a dark one, so the glass keeps the tone of the page and its label the same ink. */
.vds-button[data-variant="soft"][data-vds-glass] {
  --vds-glass-tint: oklch(from var(--button-color-solid) var(--_vds-glass-dye-l, 0.88) min(c, 0.13) h);
}
/* A solid button is painted in its own color, a little brighter than the fill: glass lets light in. */
.vds-button[data-variant="solid"][data-vds-glass]:not([data-vds-glass-ready], [data-color="warning"], [data-color="contrast"], [data-color="accent"]) {
  background-color: oklch(from var(--button-bg) calc(l + 0.03) calc(c * 1.06) h);
}

/* An attached group is one piece of glass. Its members lie on it with no fill of their own at
   rest, and the line between two of them is all that is left of their borders. */
.vds-button-group[data-vds-glass-ready]::after {
  box-shadow: none;
}
.vds-button-group[data-vds-glass-ready] > .vds-button {
  border-color: transparent;
  box-shadow: none;
}
.vds-button-group[data-vds-glass-ready] > .vds-button:not(:hover, :active, :focus-visible) {
  background-color: transparent;
}
/* The canvas is the group's last child: the last button is still the last member, and keeps its round end. */
.vds-button-group[data-vds-glass][data-orientation="horizontal"] > .vds-button:nth-last-child(1 of .vds-button) {
  border-inline-end-width: var(--button-border-width);
  border-start-end-radius: var(--button-radius);
  border-end-end-radius: var(--button-radius);
}
.vds-button-group[data-vds-glass][data-orientation="vertical"] > .vds-button:nth-last-child(1 of .vds-button) {
  border-block-end-width: var(--button-border-width);
  border-end-start-radius: var(--button-radius);
  border-end-end-radius: var(--button-radius);
}
/* A group of solid buttons is painted in the color its members have, as one solid button is. */
.vds-button-group[data-vds-glass]:has(> .vds-button[data-variant="solid"]):not([data-vds-glass-ready]) {
  background-color: var(--vds-glass-group-color, var(--vds-color-primary-solid));
}
.vds-button-group[data-vds-glass-ready][data-orientation="horizontal"] > .vds-button:not(:first-child) {
  border-inline-start-color: color-mix(in oklch, currentColor 18%, transparent);
}
.vds-button-group[data-vds-glass-ready][data-orientation="vertical"] > .vds-button:not(:first-child) {
  border-block-start-color: color-mix(in oklch, currentColor 18%, transparent);
}
/* A group of soft buttons is dyed as one soft button is, in the color its members have. */
.vds-button-group[data-vds-glass]:has(> .vds-button[data-variant="soft"]) {
  --vds-glass-tint: oklch(from var(--vds-glass-group-color, var(--vds-color-primary-solid)) var(--_vds-glass-dye-l, 0.88) min(c, 0.13) h);
}
.vds-button-group[data-vds-glass]:has(> .vds-button[data-color="success"]) { --vds-glass-group-color: var(--vds-color-success-solid); }
.vds-button-group[data-vds-glass]:has(> .vds-button[data-color="warning"]) { --vds-glass-group-color: var(--vds-color-warning-solid); }
.vds-button-group[data-vds-glass]:has(> .vds-button[data-color="danger"]) { --vds-glass-group-color: var(--vds-color-danger-solid); }
.vds-button-group[data-vds-glass]:has(> .vds-button[data-color="info"]) { --vds-glass-group-color: var(--vds-color-info-solid); }
.vds-button-group[data-vds-glass]:has(> .vds-button[data-color="accent"]) { --vds-glass-group-color: var(--vds-color-accent-solid, var(--vds-color-accent-emphasis)); }
.vds-button-group[data-vds-glass]:has(> .vds-button[data-color="contrast"]) { --vds-glass-group-color: var(--vds-color-bg-inverse); }

/* ── Structure ────────────────────────────────────────────────────────────────────────────────
   The canvas is the last child of its host. Rules that ask for the last child mean the last
   part: said again here for the one before the canvas. */
.vds-card > :where(.vds-card-header, .vds-card-content, .vds-card-footer):nth-last-child(1 of :not([data-vds-glass-canvas])) {
  padding-block-end: var(--card-padding-block);
}

/* ── Travelling parts ─────────────────────────────────────────────────────────────────────────
   The selection of Tabs, SegmentedControl and BottomNav and the knob of a Switch or Slider, at
   rest and while a lens is drawn in their place (follow-lens.ts). Keep this section last. */

/* On a track of glass the selection rests as a raised pill (Selected, above). */
.vds-tabs-list[data-variant="segmented"][data-vds-glass-ready] .vds-tabs-trigger {
  --tabs-trigger-color: color-mix(in oklch, var(--vds-color-text) 78%, transparent);
  --tabs-trigger-color-hover: var(--vds-color-text);
  --tabs-trigger-bg-active: var(--vds-glass-selected);
  --tabs-trigger-shadow-active: var(--vds-glass-selected-shadow);
}
.vds-tabs-list[data-variant="segmented"][data-vds-glass-ready][data-animated="true"]::after {
  background-color: var(--vds-glass-selected);
  box-shadow: var(--vds-glass-selected-shadow);
}

/* The lens has taken the pill's place. Around it the labels read as unselected: the lens paints
   the selected color itself, cut to its own shape. */
.vds-tabs-list[data-vds-glass-moving]::after {
  opacity: 0;
}
.vds-tabs-list[data-vds-glass-moving] .vds-tabs-trigger {
  transition: scale var(--vds-spring-press-duration, 300ms) var(--vds-spring-press, ease-out);
}
.vds-tabs-list[data-vds-glass-traveling] .vds-tabs-trigger {
  color: var(--tabs-trigger-color) !important;
}
.vds-tabs-list[data-vds-glass-traveling] .vds-tabs-trigger .vds-control-text {
  background-image: none;
  -webkit-text-fill-color: currentColor;
}

/* A bar of glass: the selection is a pill as wide as its tab, and the component's own is not shown. */
[data-vds-glass-pill] {
  background-color: var(--vds-glass-selected);
  box-shadow: var(--vds-glass-selected-shadow);
}
.vds-bottom-nav[data-vds-glass-lensed] .vds-bottom-nav__sliding-indicator {
  visibility: hidden;
}
.vds-bottom-nav[data-vds-glass-lensed] .vds-bottom-nav__item .vds-bottom-nav__icon::before {
  display: none;
}
/* Sideways drags the selection; the page still scrolls up and down. */
.vds-bottom-nav[data-vds-glass-lensed] .vds-bottom-nav__item {
  touch-action: pan-y;
}
.vds-bottom-nav[data-vds-glass-moving] .vds-bottom-nav__item {
  color: var(--item-color) !important;
  transition-property: background-color, transform;
}

/* A knob whose lens is drawn. It comes back in one frame: its fill does not fade in. */
.vds-switch-thumb[data-vds-glass-moving] {
  opacity: 0;
}
[data-surface-style="liquid-glass"] .vds-slider-thumb {
  transition:
    box-shadow var(--vds-duration-fast, 100ms) var(--vds-ease-out, ease-out),
    scale var(--_lift);
}
.vds-slider-thumb[data-vds-glass-moving] {
  background-color: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  outline-color: transparent !important;
}

```

## packages/surface-crystal-glass/src/index.css

```css
/* Crystal glass. Load it after the stylesheet of liquid glass, which it builds on.

   How a part looks before its glass is drawn, and how a bar or a pane looks for good (still.ts):
   the tint, the rim and the shine of the drawn glass. Only what the page passes under blurs it: a
   blur on a part that scrolls is worked out every frame. The covers are computed: text stays at
   4.5:1 over any color behind it, without a filter that would make the glass dull. */
[data-vds-glass-crystal] {
  --vds-control-backdrop: none;
  --vds-surface-backdrop: none;
  --vds-navigation-backdrop: blur(14px) saturate(1.7) var(--_vds-liquid-tone);
  --vds-overlay-backdrop: blur(14px) saturate(1.7);
}
[data-vds-glass-still] {
  --_vds-still-cover: rgb(250 249 253 / 0.57);
  --_vds-still-line: rgb(255 255 255 / 1);
  --_vds-still-line-far: rgb(255 255 255 / 0.9);
  --_vds-still-band: rgb(255 255 255 / 0.5);
  /* The thickness of the glass: it is darker just inside the light on its rim. */
  --_vds-still-depth: rgb(38 28 84 / 0.13);
  --_vds-still-edge: rgb(30 20 70 / 0.13);
  --_vds-still-cast: 0 1px 2px rgb(0 0 0 / 0.05), 0 6px 14px -6px rgb(0 0 0 / 0.14);
  --_vds-still-shine: linear-gradient(150deg, rgb(255 255 255 / 0.38), rgb(255 255 255 / 0.04) 40%, rgb(38 28 84 / 0.035) 66%, rgb(255 255 255 / 0.24));
}
[data-vds-glass-still][data-vds-glass-tone="dark"] {
  --_vds-still-cover: rgb(20 19 24 / 0.72);
  --_vds-still-line: rgb(255 255 255 / 0.42);
  --_vds-still-line-far: rgb(255 255 255 / 0.24);
  --_vds-still-band: rgb(255 255 255 / 0.07);
  --_vds-still-depth: rgb(0 0 0 / 0.3);
  --_vds-still-edge: rgb(255 255 255 / 0.08);
  --_vds-still-cast: 0 1px 2px rgb(0 0 0 / 0.2), 0 6px 14px -6px rgb(0 0 0 / 0.4);
  --_vds-still-shine: linear-gradient(150deg, rgb(255 255 255 / 0.09), rgb(255 255 255 / 0.01) 38%, transparent 62%, rgb(255 255 255 / 0.04));
}
[data-vds-glass-still]:not([data-vds-glass-still="tinted"]) {
  background-color: var(--_vds-still-cover);
  background-image: linear-gradient(var(--vds-glass-dye, transparent), var(--vds-glass-dye, transparent)), var(--_vds-still-shine);
  background-origin: border-box;
  border-color: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
[data-vds-glass-still]:not(:focus-visible) {
  box-shadow:
    inset 1px 1px 0.5px -0.5px var(--_vds-still-line),
    inset -1px -1px 0.5px -0.5px var(--_vds-still-line-far),
    inset 0 0 2px 1px var(--_vds-still-band),
    inset 0 2px 6px 0 var(--_vds-still-depth),
    inset 0 -2px 6px 0 color-mix(in srgb, var(--_vds-still-depth) 55%, transparent),
    0 0 0 0.5px var(--_vds-still-edge),
    var(--_vds-still-cast);
}
/* Painted in its own color, with the light of the rim on it. */
[data-vds-glass-still="tinted"] {
  --vds-control-solid-fill: 100%;
  --_vds-still-line: rgb(255 255 255 / 0.6);
  --_vds-still-line-far: rgb(255 255 255 / 0.32);
  --_vds-still-band: rgb(255 255 255 / 0.16);
  --_vds-still-depth: rgb(0 0 0 / 0.14);
  --_vds-still-edge: transparent;
}
:is(.vds-button, .vds-button-group)[data-vds-glass-still]:is([data-variant="soft"], :has(> .vds-button[data-variant="soft"])) {
  --_vds-still-cover: color-mix(in srgb, var(--vds-glass-tint) 72%, transparent);
}
/* Drawn as real glass: the picture has the tint, the rim and the shine. */
[data-vds-glass-still][data-vds-glass-ready]:not([data-vds-glass-still="tinted"], .vds-button) {
  background-image: linear-gradient(var(--vds-glass-dye, transparent), var(--vds-glass-dye, transparent));
}
.vds-button[data-vds-glass-still][data-vds-glass-ready]:not([data-vds-glass-still="tinted"]) {
  --_vds-still-shine: none;
}
/* The state of a button is a wash over its glass. */
.vds-button[data-vds-glass-still]:not([data-vds-glass-still="tinted"]) {
  background-image: linear-gradient(var(--button-overlay, transparent), var(--button-overlay, transparent)), var(--_vds-still-shine);
}
[data-vds-glass-still="card"] {
  --_vds-still-cast: 0 1px 2px rgb(0 0 0 / 0.04), 0 16px 32px -12px rgb(0 0 0 / 0.16);
}
[data-vds-glass-still]:is([data-vds-glass-still="bar"], [data-vds-glass-still="pane"]) {
  -webkit-backdrop-filter: blur(14px) saturate(1.7);
  backdrop-filter: blur(14px) saturate(1.7);
}
/* A bar has no picture of its own, so its rim is as deep as the drawn glass next to it. */
[data-vds-glass-still="bar"]:not(:focus-visible) {
  box-shadow:
    inset 1px 1px 0.5px -0.5px var(--_vds-still-line),
    inset -1px -1px 0.5px -0.5px var(--_vds-still-line-far),
    inset 0 0 1.5px 1px var(--_vds-still-band),
    inset 0 5px 9px -2px var(--_vds-still-depth),
    inset 0 0 8px 0 var(--_vds-still-depth),
    0 0 0 0.5px var(--_vds-still-edge),
    var(--_vds-still-cast);
}
[data-vds-glass-still="pane"] {
  --_vds-still-cover: rgb(255 255 255 / 0.68);
  --_vds-still-cast: 0 16px 36px rgb(0 0 0 / 0.1), 0 28px 60px -8px rgb(0 0 0 / 0.14);
}
[data-vds-glass-still="pane"][data-vds-glass-tone="dark"] {
  --_vds-still-cover: rgb(14 13 18 / 0.76);
}
/* A list that fills the glass it lies in has no surface of its own there. */
[data-vds-glass-still] .vds-command:not([data-vds-glass-still]) {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
}

/* ── States ───────────────────────────────────────────────────────────────────────────────────
   What liquid glass says for a part that is drawn, for a part that is not drawn yet. */
:is(.vds-input, .vds-textarea, .vds-select-trigger, .vds-combobox-trigger, .vds-number-input, .vds-tag-input)[data-vds-glass-still]:is([aria-invalid="true"], [data-invalid]):not(button:focus-visible) {
  outline: 1.5px solid var(--vds-color-danger-9);
  outline-offset: -1.5px;
}
:is(.vds-input, .vds-textarea, .vds-number-input, .vds-tag-input)[data-vds-glass-still]:focus-within {
  outline: 1px solid var(--vds-field-focus-border);
  outline-offset: -1px;
}
.vds-button[data-variant="soft"][data-vds-glass-still] {
  --vds-glass-tint: oklch(from var(--button-color-solid) var(--_vds-glass-dye-l, 0.88) min(c, 0.13) h);
}
.vds-button-group[data-vds-glass-still]::after {
  box-shadow: none;
}
.vds-button-group[data-vds-glass-still] > .vds-button {
  border-color: transparent;
  box-shadow: none;
}
.vds-button-group[data-vds-glass-still] > .vds-button:not(:hover, :active, :focus-visible) {
  background-color: transparent;
}
.vds-button-group[data-vds-glass-still]:has(> .vds-button[data-variant="solid"]):not([data-vds-glass-ready]) {
  background-color: var(--vds-glass-group-color, var(--vds-color-primary-solid));
}
.vds-button-group[data-vds-glass-still][data-orientation="horizontal"] > .vds-button:not(:first-child) {
  border-inline-start-color: color-mix(in oklch, currentColor 18%, transparent);
}
.vds-button-group[data-vds-glass-still][data-orientation="vertical"] > .vds-button:not(:first-child) {
  border-block-start-color: color-mix(in oklch, currentColor 18%, transparent);
}
.vds-button-group[data-vds-glass-still]:has(> .vds-button[data-variant="soft"]) {
  --vds-glass-tint: oklch(from var(--vds-glass-group-color, var(--vds-color-primary-solid)) var(--_vds-glass-dye-l, 0.88) min(c, 0.13) h);
}
.vds-button-group[data-vds-glass-still]:has(> .vds-button[data-color="success"]) { --vds-glass-group-color: var(--vds-color-success-solid); }
.vds-button-group[data-vds-glass-still]:has(> .vds-button[data-color="warning"]) { --vds-glass-group-color: var(--vds-color-warning-solid); }
.vds-button-group[data-vds-glass-still]:has(> .vds-button[data-color="danger"]) { --vds-glass-group-color: var(--vds-color-danger-solid); }
.vds-button-group[data-vds-glass-still]:has(> .vds-button[data-color="info"]) { --vds-glass-group-color: var(--vds-color-info-solid); }
.vds-button-group[data-vds-glass-still]:has(> .vds-button[data-color="accent"]) { --vds-glass-group-color: var(--vds-color-accent-solid, var(--vds-color-accent-emphasis)); }
.vds-button-group[data-vds-glass-still]:has(> .vds-button[data-color="contrast"]) { --vds-glass-group-color: var(--vds-color-bg-inverse); }
.vds-tabs-list[data-variant="segmented"][data-vds-glass-still] .vds-tabs-trigger {
  --tabs-trigger-color: color-mix(in oklch, var(--vds-color-text) 78%, transparent);
  --tabs-trigger-color-hover: var(--vds-color-text);
  --tabs-trigger-bg-active: var(--vds-glass-selected);
  --tabs-trigger-shadow-active: var(--vds-glass-selected-shadow);
}
.vds-tabs-list[data-variant="segmented"][data-vds-glass-still][data-animated="true"]::after {
  background-color: var(--vds-glass-selected);
  box-shadow: var(--vds-glass-selected-shadow);
}

```

## packages/tokens/src/colors/semantic/background.css

```css
@layer tokens {
  /* Background / surface / scrim semantic layer */

  :root,
  [data-theme] {
    /* One scheme, the one the tokens are in. Not `light dark`: dark values follow
       `data-theme`, not the system, so the browser's own parts must do the same. */
    color-scheme: light;
  }
  [data-theme="light"] {
    color-scheme: light;
  }
  [data-theme="dark"],
  [data-theme="dark-oled"] {
    color-scheme: dark;
  }

  :root,
  [data-theme] {
    /* ─── Backgrounds ─── */
    /* Surfaces are neutral steps, never a gray mixed with primary: the
       neutral scale already carries the brand hue. */
    --vds-color-bg:          var(--vds-color-neutral-1);
    --vds-color-bg-subtle:   var(--vds-color-neutral-2);
    /* Step 4 shows on step 3 layers. Opaque: sticky bars use it to hide what passes behind. */
    --vds-color-bg-muted:    var(--vds-color-neutral-4);
    --vds-color-bg-disabled: var(--vds-color-neutral-4);
    --vds-color-bg-inverse:  var(--vds-color-neutral-12);

    /* ─── Surfaces / elevation ─── */
    --vds-color-surface-container-low:  var(--vds-color-neutral-2);
    --vds-color-surface-container:      var(--vds-color-neutral-3);
    --vds-color-surface-container-high: var(--vds-color-neutral-4);
    /* Translucent, so a field stays visible on any parent, including a
       navigation surface that is itself step 3. */
    --vds-color-surface-field:          var(--vds-color-neutral-a3);
    --vds-color-primary-container: var(--vds-color-primary-4);
    --vds-color-on-primary-container: var(--vds-color-primary-12);
    --vds-color-on-surface-variant: var(--vds-color-neutral-11);
    --vds-color-surface:          var(--vds-color-bg);
    --vds-color-surface-sunken:   var(--vds-color-surface-container);
    --vds-color-surface-raised:   var(--vds-color-surface-container-low);
    --vds-color-surface-overlay:  var(--vds-color-surface-container-low);
    /* Translucent: an opaque step is darker than a dark overlay and blocks glass. */
    --vds-color-surface-hover:    var(--vds-color-neutral-a3);
    --vds-color-surface-active:   var(--vds-color-neutral-a4);
    --vds-color-surface-selected: var(--vds-color-primary-3);
    --vds-color-surface-inverse:  var(--vds-color-neutral-12);

    /* ─── Tonal surface inputs ───
       Read by ../../surface-styles.css. Every other mode brings its own
       inputs in its surface-* package. Light values here, dark values below. */
    /* The selected segment of a tab strip: always lighter than its track. */
    --vds-color-segment-selected:       var(--vds-color-neutral-1);
    /* Tone alone separates the layers, so they sit two steps apart. */
    --vds-color-mode-canvas-tonal:      var(--vds-color-neutral-3);
    --vds-color-mode-surface-tonal:     var(--vds-color-neutral-1);
    --vds-color-mode-nav-tonal:         var(--vds-color-neutral-1);
    --vds-color-mode-overlay-solid:     var(--vds-color-neutral-1);
    --vds-shadow-ink: 0.2 0.03 var(--vds-neutral-hue);
    --vds-shadow-strength: 1;

    /* ─── Scrim (canonical) ───
       Always black alpha — shadows/scrims must not invert in dark.
       The older `overlay*` spelling lives in ../aliases.css. */
    --vds-color-scrim:        var(--vds-color-black-a7);
    --vds-color-scrim-light:  var(--vds-color-black-a4);
    --vds-color-scrim-strong: var(--vds-color-black-a9);

    /* ─── Shadow tint tokens ───
       Drop-in for `box-shadow: 0 1px 3px var(--shadow-tint)` so
       components don't hardcode `black`. */
    --vds-color-shadow-tint-low:    var(--vds-color-black-a3);
    --vds-color-shadow-tint:        var(--vds-color-black-a5);
    --vds-color-shadow-tint-strong: var(--vds-color-black-a7);

    /* ─── Highlight tints (glass/frost overlays on media) ─── */
    --vds-color-highlight-tint:        var(--vds-color-white-a3);
    --vds-color-highlight-tint-strong: var(--vds-color-white-a7);
  }
  [data-theme="dark"],
  [data-theme="dark-oled"] {
    /* Higher is lighter in dark. Sunken sits below the canvas. */
    --vds-color-surface-sunken: color-mix(in oklch, var(--vds-color-neutral-1), black 25%);
    /* Two steps above its step 4 track. */
    --vds-color-segment-selected:       var(--vds-color-neutral-6);
    --vds-color-mode-canvas-tonal:      var(--vds-color-neutral-1);
    --vds-color-mode-surface-tonal:     var(--vds-color-neutral-3);
    --vds-color-mode-nav-tonal:         var(--vds-color-neutral-3);
    --vds-color-mode-overlay-solid:     var(--vds-color-neutral-4);
    /* Shadows barely read on dark: pure black ink at three times the alpha. */
    --vds-shadow-ink: 0 0 0;
    --vds-shadow-strength: 3;
  }
  [data-theme="dark-oled"] {
    --vds-color-surface-sunken: var(--vds-color-bg);
  }
}

```

## packages/tokens/src/colors/semantic/border.css

```css
@layer tokens {
  /*
   * ── Border semantic layer ──
   *
   * Canonical home for every border token.
   *
   *   border             = default UI border      (neutral-7)
   *   border-interactive = boundary of a control  (neutral-9)
   *   border-muted       = subtle border          (neutral-6)
   *   border-subtle      = alias of border-muted  (neutral-6)
   *   border-strong      = strong divider         (neutral-8)
   *   border-disabled    = disabled element       (neutral-5)
   *   border-input       = form input border      (neutral-7)
   *   border-input-hover = form input on hover    (neutral-8)
   *   border-input-focus = form input on focus    (neutral-11)
   *   border-focus       = generic focus border   (primary-9)
   *   divider            = horiz/vert separator   (neutral-a6)
   *   border-{intent}         = per-intent border (intent-7)
   *   border-{intent}-strong  = per-intent strong (intent-9)
   */

  :root,
  [data-theme] {
    /* ─── Neutral borders ─── */
    --vds-color-border:          var(--vds-color-neutral-7);
    --vds-color-border-muted:    var(--vds-color-neutral-6);
    --vds-color-border-subtle:   var(--vds-color-neutral-6);
    --vds-color-border-strong:   var(--vds-color-neutral-8);
    --vds-color-border-disabled: var(--vds-color-neutral-5);

    /* ─── Interactive boundary ───
     * WCAG 1.4.11 wants the boundary of a control (the thing that tells
     * you an input IS an input) to clear 3:1 against its surroundings.
     * `--vds-color-border` is neutral-7 — 1.73:1 light, 2.01:1 dark. It
     * is a *divider* weight, correct for separating content, wrong for
     * outlining a control. neutral-9 is the first step that clears the
     * bar: 4.11:1 light, 3.57:1 dark, 3.89:1 oled.
     *
     * Use this on anything a user can operate — input, select, textarea,
     * checkbox, radio, switch track, slider rail, outlined button. Keep
     * `--vds-color-border` for cards, dividers and other decoration. */
    --vds-color-border-interactive: var(--vds-color-neutral-9);

    /* ─── Form input borders ─── */
    --vds-color-border-input:       var(--vds-color-neutral-7);
    --vds-color-border-input-hover: var(--vds-color-neutral-8);
    --vds-color-border-input-focus: var(--vds-color-neutral-11);

    /* ─── Focus border ─── */
    --vds-color-border-focus: var(--vds-color-primary-9);

    /* ─── Divider ─── */
    --vds-color-divider: var(--vds-color-neutral-a6);

    /* ─── Per-intent borders ─── */
    --vds-color-border-primary:        var(--vds-color-primary-7);
    --vds-color-border-primary-strong: var(--vds-color-primary-9);
    --vds-color-border-success:        var(--vds-color-success-7);
    --vds-color-border-success-strong: var(--vds-color-success-9);
    --vds-color-border-warning:        var(--vds-color-warning-7);
    --vds-color-border-warning-strong: var(--vds-color-warning-11);
    --vds-color-border-danger:         var(--vds-color-danger-7);
    --vds-color-border-danger-strong:  var(--vds-color-danger-9);
    --vds-color-border-info:           var(--vds-color-info-7);
    --vds-color-border-info-strong:    var(--vds-color-info-9);
    --vds-color-border-accent:         var(--vds-color-accent-7);
    --vds-color-border-accent-strong:  var(--vds-color-accent-11);
  }

  /* Light warning-9 is 2.57:1 against the canvas, so the strong warning
     border uses the ink step in light and the solid step in dark. */
  [data-theme="dark"],
  [data-theme="dark-oled"] {
    --vds-color-border-warning-strong: var(--vds-color-warning-9);
  }
}

```

## docs/surface-styles.md

Read [surface-styles.md](../../virtari-design-system/references/surface-styles.md). It is kept once, in the `virtari-design-system` skill.