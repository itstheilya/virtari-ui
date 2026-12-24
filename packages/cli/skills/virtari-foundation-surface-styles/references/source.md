## packages/tokens/src/surface-styles.css

```css
@layer tokens {
  /*
   * Surface modes: data-surface-style = tonal | bordered | elevated | glass | liquid-glass.
   *
   * Each mode separates a surface from what is behind it in one way, and owns
   * the colors that way needs (docs/color-system.md has the rules and the
   * measured contrast):
   *   tonal         lightness: one neutral step per level, no lines, no resting shadow
   *   bordered      lines: one fill everywhere, step 6 on containers, neutral-a9 on controls
   *   elevated      shadow: light canvas one step darker than cards; dark lifts the surface
   *   glass         blur: translucent neutral at 72% (82% on overlays) over the app backdrop
   *   liquid-glass  everything is glass: navigation and overlays (66%), surfaces (72%), controls
   *
   * A mode is inherited as numbers, not as resolved colors, so a nested
   * [data-theme] re-resolves every role against its own palette. Exactly one
   * flag is 1 (none for tonal). At the 0/100 endpoints color-mix returns an
   * existing palette color exactly.
   */
  :root,
  [data-surface-style="tonal"] {
    --_vds-surface-bordered: 0;
    --_vds-surface-elevated: 0;
    --_vds-surface-glass: 0;
    --_vds-surface-liquid: 0;
    --_vds-surface-glass-fallback: 0;
    --vds-surface-backdrop: none;
    --vds-navigation-backdrop: none;
    --vds-overlay-backdrop: none;
    --vds-surface-rim: 0 0 0 0 transparent;
  }
  :root {
    --_vds-field-strong: 0;
    --_vds-rim-light: 0.9;
    --_vds-liquid-tone: contrast(0.22) brightness(1.7);
    /* Compresses whatever is behind glass towards the theme's own lightness, so
       text on it keeps its contrast over any content. */
    --vds-glass-tone: contrast(0.35) brightness(1.4);
  }
  [data-theme="light"] { --vds-glass-tone: contrast(0.35) brightness(1.4); --_vds-liquid-tone: contrast(0.22) brightness(1.7); --_vds-rim-light: 0.9; }
  [data-theme="dark"], [data-theme="dark-oled"] { --vds-glass-tone: contrast(0.35) brightness(0.3); --_vds-liquid-tone: contrast(0.35) brightness(0.3); --_vds-rim-light: 0.38; }
  [data-surface-style="bordered"] {
    --_vds-surface-bordered: 1;
    --_vds-surface-elevated: 0;
    --_vds-surface-glass: 0;
    --_vds-surface-liquid: 0;
    --_vds-surface-glass-fallback: 0;
    --vds-surface-backdrop: none;
    --vds-navigation-backdrop: none;
    --vds-overlay-backdrop: none;
    --vds-surface-rim: 0 0 0 0 transparent;
  }
  [data-surface-style="elevated"] {
    --_vds-surface-bordered: 0;
    --_vds-surface-elevated: 1;
    --_vds-surface-glass: 0;
    --_vds-surface-liquid: 0;
    --_vds-surface-glass-fallback: 0;
    --vds-surface-backdrop: none;
    --vds-navigation-backdrop: none;
    --vds-overlay-backdrop: none;
    --vds-surface-rim: 0 0 0 0 transparent;
  }
  [data-surface-style="glass"] {
    --_vds-surface-bordered: 0;
    --_vds-surface-elevated: 0;
    --_vds-surface-glass: 1;
    --_vds-surface-liquid: 0;
    --_vds-surface-glass-fallback: 0;
    /* Fields are never blurred themselves; they sit on a surface that is. */
    --vds-surface-backdrop: blur(20px) saturate(1.6) var(--vds-glass-tone);
    --vds-navigation-backdrop: blur(20px) saturate(1.6) var(--vds-glass-tone);
    --vds-overlay-backdrop: blur(24px) saturate(1.6) var(--vds-glass-tone);
    --vds-surface-rim:
      inset 0 1px 0 0 var(--vds-color-glass-rim),
      inset 0 0 0 1px var(--vds-color-white-a2);
  }
  [data-surface-style="liquid-glass"] {
    --_vds-surface-bordered: 0;
    --_vds-surface-elevated: 0;
    --_vds-surface-glass: 0;
    --_vds-surface-liquid: 1;
    --_vds-surface-glass-fallback: 0;
    /* Controls are glass too. The numbers inherit, so a component only mixes
       them into its own fill and never asks which mode is on:
         background: color-mix(in oklch, <fill> var(--vds-control-fill), transparent);
       A surface that is blurred itself sets --vds-control-backdrop: none for
       its content, because blur inside blur costs a lot and shows nothing. */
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
  :root, [data-surface-style]:not([data-surface-style="liquid-glass"]) {
    --vds-control-fill: 100%;
    --vds-control-solid-fill: 100%;
    --vds-control-backdrop: none;
    --vds-control-rim: 0 0 0 0 transparent;
  }
  [data-field-tone="strong"] { --_vds-field-strong: 1; }
  [data-field-tone="default"] { --_vds-field-strong: 0; }

  /* Glass needs a real backdrop blur and a user who wants transparency.
     Without either, both glass modes resolve to the tonal values with a
     container border, which keeps every contrast guarantee. */
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    [data-surface-style="glass"],
    [data-surface-style="liquid-glass"] {
      --_vds-surface-glass: 0;
      --_vds-surface-liquid: 0;
      --_vds-surface-glass-fallback: 1;
      --vds-control-fill: 100%;
      --vds-control-solid-fill: 100%;
      --vds-control-backdrop: none;
      --vds-control-rim: 0 0 0 0 transparent;
      --vds-surface-backdrop: none;
      --vds-navigation-backdrop: none;
      --vds-overlay-backdrop: none;
      --vds-surface-rim: 0 0 0 0 transparent;
    }
  }
  @media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
    [data-surface-style="glass"],
    [data-surface-style="liquid-glass"] {
      --_vds-surface-glass: 0;
      --_vds-surface-liquid: 0;
      --_vds-surface-glass-fallback: 1;
      --vds-control-fill: 100%;
      --vds-control-solid-fill: 100%;
      --vds-control-backdrop: none;
      --vds-control-rim: 0 0 0 0 transparent;
      --vds-surface-backdrop: none;
      --vds-navigation-backdrop: none;
      --vds-overlay-backdrop: none;
      --vds-surface-rim: 0 0 0 0 transparent;
    }
  }

  :root, [data-theme], [data-surface-style], [data-field-tone] {
    /* Page background. App shells use this, not --vds-color-bg: elevated and
       glass need a canvas one step away from their surfaces. */
    --vds-canvas-bg: color-mix(in oklch, var(--vds-color-mode-canvas-elevated) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-mode-canvas-glass) calc((var(--_vds-surface-glass) + var(--_vds-surface-liquid)) * 100%), var(--vds-color-bg)));
    --vds-surface-bg: color-mix(in oklch, var(--vds-color-bg) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, var(--vds-color-mode-surface-elevated) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-glass) calc((var(--_vds-surface-glass) + var(--_vds-surface-liquid)) * 100%), var(--vds-color-surface-container-low))));
    --vds-navigation-bg: color-mix(in oklch, var(--vds-color-bg) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, var(--vds-color-mode-surface-elevated) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-glass) calc(var(--_vds-surface-glass) * 100%), color-mix(in oklch, var(--vds-color-glass-liquid) calc(var(--_vds-surface-liquid) * 100%), var(--vds-color-mode-nav-tonal)))));
    --vds-overlay-bg: color-mix(in oklch, var(--vds-color-mode-overlay-bordered) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, var(--vds-color-glass-thick) calc(var(--_vds-surface-glass) * 100%), color-mix(in oklch, var(--vds-color-glass-liquid) calc(var(--_vds-surface-liquid) * 100%), var(--vds-color-mode-overlay-solid))));
    /* Containers: step 6 in bordered (decorative, not a control boundary),
       a faint outline on glass, a hairline for elevated on OLED. */
    --vds-surface-border: color-mix(in oklch, var(--vds-color-neutral-6) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, var(--vds-color-neutral-a3) calc((var(--_vds-surface-glass) + var(--_vds-surface-liquid)) * 100%), color-mix(in oklch, var(--vds-color-mode-elevated-outline) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-neutral-6) calc(var(--_vds-surface-glass-fallback) * 100%), transparent))));
    --vds-navigation-border: color-mix(in oklch, var(--vds-color-neutral-6) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, var(--vds-color-neutral-a3) calc(var(--_vds-surface-glass) * 100%), color-mix(in oklch, var(--vds-color-neutral-a3) calc(var(--_vds-surface-liquid) * 100%), color-mix(in oklch, var(--vds-color-mode-elevated-outline) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-neutral-6) calc(var(--_vds-surface-glass-fallback) * 100%), transparent)))));
    --vds-overlay-border: color-mix(in oklch, var(--vds-color-neutral-6) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, var(--vds-color-neutral-a3) calc(var(--_vds-surface-glass) * 100%), color-mix(in oklch, var(--vds-color-neutral-a3) calc(var(--_vds-surface-liquid) * 100%), color-mix(in oklch, var(--vds-color-neutral-6) calc(var(--_vds-surface-glass-fallback) * 100%), var(--vds-color-neutral-a3)))));

    --vds-field-rest-bg: color-mix(in oklch, var(--vds-color-bg) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, var(--vds-color-mode-field-elevated) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-neutral-a3) calc(var(--_vds-surface-glass) * 100%), color-mix(in oklch, var(--vds-color-glass) calc(var(--_vds-surface-liquid) * 100%), var(--vds-color-surface-field)))));
    --vds-field-bg: color-mix(in oklch, var(--vds-color-neutral-a4) calc(var(--_vds-field-strong) * 100%), var(--vds-field-rest-bg));
    /* Every mode gives a field one boundary cue at 3:1 or better (WCAG 1.4.11):
       a full border in bordered and on liquid glass, a bottom line everywhere else. neutral-a9
       measures 3.2:1 (light) to 4.5:1 (dark) on steps 1 to 4. */
    --vds-field-border: color-mix(in oklch, var(--vds-color-neutral-a9) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, color-mix(in oklch, var(--vds-color-text-muted) 55%, var(--vds-color-border-interactive)) calc(var(--_vds-surface-liquid) * 100%), transparent));
    --vds-field-border-hover: color-mix(in oklch, var(--vds-color-neutral-a10) calc(var(--_vds-surface-bordered) * 100%), color-mix(in oklch, var(--vds-color-text-muted) calc(var(--_vds-surface-liquid) * 100%), transparent));
    --vds-field-indicator: color-mix(in oklch, transparent calc((var(--_vds-surface-bordered) + var(--_vds-surface-liquid)) * 100%), var(--vds-color-neutral-a9));
    --vds-field-indicator-hover: color-mix(in oklch, transparent calc((var(--_vds-surface-bordered) + var(--_vds-surface-liquid)) * 100%), var(--vds-color-neutral-a10));

    /* Shadows are built from the flags so they re-resolve at a theme
       boundary too. An inactive layer has zero alpha. The inset layer is the
       dark elevated highlight or the glass rim. */
    --vds-surface-shadow:
      0 1px 3px 0 oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength) * var(--_vds-surface-elevated))),
      0 1px 2px -1px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength) * var(--_vds-surface-elevated))),
      0 6px 16px -4px oklch(var(--vds-shadow-ink) / calc(0.08 * var(--vds-shadow-strength) * (var(--_vds-surface-glass) + var(--_vds-surface-liquid)))),
      inset 1px 1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * var(--_vds-surface-liquid))),
      inset -1px -1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.6 * var(--_vds-surface-liquid))),
      inset 0 0 8px 0 rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.2 * var(--_vds-surface-liquid))),
      inset 0 1px 0 0 color-mix(in oklch, var(--vds-color-mode-elevated-highlight) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-glass-rim) calc(var(--_vds-surface-glass) * 100%), transparent));
    --vds-navigation-shadow:
      0 1px 2px 0 oklch(var(--vds-shadow-ink) / calc(0.05 * var(--vds-shadow-strength) * var(--_vds-surface-elevated))),
      0 6px 16px -4px oklch(var(--vds-shadow-ink) / calc(0.08 * var(--vds-shadow-strength) * var(--_vds-surface-glass))),
      0 12px 32px -8px oklch(var(--vds-shadow-ink) / calc(0.14 * var(--vds-shadow-strength) * var(--_vds-surface-liquid))),
      inset 1px 1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * var(--_vds-surface-liquid))),
      inset -1px -1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.6 * var(--_vds-surface-liquid))),
      inset 0 0 8px 0 rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.2 * var(--_vds-surface-liquid))),
      inset 0 1px 0 0 color-mix(in oklch, var(--vds-color-mode-elevated-highlight) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-glass-rim) calc(var(--_vds-surface-glass) * 100%), color-mix(in oklch, var(--vds-color-glass-rim) calc(var(--_vds-surface-liquid) * 100%), transparent)));
    /* Overlays float over unknown content, so they keep a shadow in every
       mode: md in bordered, xl on liquid glass, lg otherwise. */
    --vds-overlay-shadow:
      0 10px 15px -3px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength) * (1 - var(--_vds-surface-bordered) - var(--_vds-surface-liquid)))),
      0 4px 6px -4px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength) * (1 - var(--_vds-surface-bordered) - var(--_vds-surface-liquid)))),
      0 4px 6px -1px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength) * var(--_vds-surface-bordered))),
      0 2px 4px -2px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength) * var(--_vds-surface-bordered))),
      0 20px 25px -5px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength) * var(--_vds-surface-liquid))),
      0 8px 10px -6px oklch(var(--vds-shadow-ink) / calc(0.1 * var(--vds-shadow-strength) * var(--_vds-surface-liquid))),
      inset 1px 1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * var(--_vds-surface-liquid))),
      inset -1px -1px 0.5px -0.5px rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.6 * var(--_vds-surface-liquid))),
      inset 0 0 8px 0 rgb(255 255 255 / calc(var(--_vds-rim-light) * 0.2 * var(--_vds-surface-liquid))),
      inset 0 1px 0 0 color-mix(in oklch, var(--vds-color-mode-elevated-highlight) calc(var(--_vds-surface-elevated) * 100%), color-mix(in oklch, var(--vds-color-glass-rim) calc(var(--_vds-surface-glass) * 100%), color-mix(in oklch, var(--vds-color-glass-rim) calc(var(--_vds-surface-liquid) * 100%), transparent)));
    --vds-field-shadow: 0 1px 2px 0 oklch(var(--vds-shadow-ink) / calc(0.05 * var(--vds-shadow-strength) * var(--_vds-surface-elevated)));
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

## packages/tokens/src/colors/semantic/background.css

```css
@layer tokens {
  /* Background / surface / scrim semantic layer */

  :root,
  [data-theme] {
    /* ─── Color-scheme signaling ───
     * Must state exactly one scheme here, and it must be the scheme the
     * tokens are actually in.
     *
     * This used to say `light dark`, which invites the browser to honor
     * prefers-color-scheme. Nothing in this repo does: there is not one
     * `@media (prefers-color-scheme: …)` rule anywhere, and every dark
     * value is keyed off `[data-theme="dark"]`. So on a machine set to
     * dark, the browser darkened everything it owns — scrollbars, form
     * controls, the canvas behind the page, autofill, spellcheck
     * underlines, `<select>` popups — while every token stayed light.
     * Dark chrome, light UI, on a theme nobody selected.
     *
     * `light` is the honest default because :root's token values are the
     * light ones. `[data-theme]` below re-states it whenever the app
     * actually switches. Add `light dark` back only together with real
     * prefers-color-scheme support — that is a product decision, not a
     * token one. */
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
    --vds-color-bg-muted:    var(--vds-color-neutral-3);
    --vds-color-bg-disabled: var(--vds-color-neutral-3);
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

    /* ─── Surface-mode inputs ───
       Theme-dependent picks that ../../surface-styles.css combines per
       data-surface-style. Light values here, dark values below. */
    /* The selected segment of a tab strip: always lighter than its track. */
    --vds-color-segment-selected:       var(--vds-color-neutral-1);
    --vds-color-mode-nav-tonal:         var(--vds-color-neutral-3);
    --vds-color-mode-overlay-solid:     var(--vds-color-neutral-1);
    --vds-color-mode-overlay-bordered:  var(--vds-color-neutral-1);
    --vds-color-mode-canvas-elevated:   var(--vds-color-neutral-2);
    --vds-color-mode-surface-elevated:  var(--vds-color-neutral-1);
    --vds-color-mode-field-elevated:    var(--vds-color-neutral-1);
    --vds-color-mode-elevated-highlight: transparent;
    --vds-color-mode-elevated-outline:  transparent;
    --vds-color-mode-canvas-glass:      var(--vds-color-neutral-2);
    /* Glass opacity floors are computed, not chosen by eye (docs/color-system.md):
       72% keeps primary text at 4.5:1 over any backdrop, 82% keeps secondary
       text there too, 66% is the lowest fill that still holds primary text. */
    --vds-color-glass:        color-mix(in oklch, var(--vds-color-neutral-1) 72%, transparent);
    --vds-color-glass-thick:  color-mix(in oklch, var(--vds-color-neutral-1) 82%, transparent);
    --vds-color-glass-liquid: color-mix(in oklch, var(--vds-color-neutral-1) 66%, transparent);
    --vds-color-glass-clear:  color-mix(in oklch, var(--vds-color-neutral-1) 25%, transparent);
    --vds-color-glass-rim:    var(--vds-color-white-a10);
    --vds-color-glass-dim:    oklch(0 0 0 / 0.45);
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
    --vds-color-segment-selected:       var(--vds-color-neutral-5);
    --vds-color-mode-nav-tonal:         var(--vds-color-neutral-2);
    --vds-color-mode-overlay-solid:     var(--vds-color-neutral-4);
    --vds-color-mode-overlay-bordered:  var(--vds-color-neutral-2);
    --vds-color-mode-canvas-elevated:   var(--vds-color-neutral-1);
    --vds-color-mode-surface-elevated:  var(--vds-color-neutral-3);
    --vds-color-mode-field-elevated:    var(--vds-color-neutral-2);
    --vds-color-mode-elevated-highlight: oklch(1 0 0 / 0.06);
    --vds-color-mode-canvas-glass:      var(--vds-color-neutral-1);
    --vds-color-glass:        color-mix(in oklch, var(--vds-color-neutral-2) 72%, transparent);
    --vds-color-glass-thick:  color-mix(in oklch, var(--vds-color-neutral-2) 82%, transparent);
    --vds-color-glass-liquid: color-mix(in oklch, var(--vds-color-neutral-2) 66%, transparent);
    --vds-color-glass-clear:  color-mix(in oklch, var(--vds-color-neutral-2) 25%, transparent);
    --vds-color-glass-rim:    var(--vds-color-white-a2);
    /* Shadows barely read on dark: pure black ink at three times the alpha. */
    --vds-shadow-ink: 0 0 0;
    --vds-shadow-strength: 3;
  }
  [data-theme="dark-oled"] {
    --vds-color-surface-sunken: var(--vds-color-bg);
    /* Shadows vanish on pure black, so elevated surfaces get a hairline. */
    --vds-color-mode-elevated-outline: var(--vds-color-white-a2);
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
   *   border-input-focus = form input on focus    (primary-9)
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
    --vds-color-border-input-focus: var(--vds-color-primary-9);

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
    --vds-color-border-accent-strong:  var(--vds-color-accent-9);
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

```md
# Surface styles

Set `data-surface-style` to `tonal`, `bordered`, `elevated`, `glass` or `liquid-glass` on the document root. The docs Settings panel persists this choice independently from color theme, direction and radius. Tonal is the default. Each mode owns its colors; the role table, the rules and the measured contrast are in [color system](./color-system.md).

All default editable shells use the same field background, border, indicator and resting shadow roles. Border width remains 1px in every style, including transparent borders, to avoid changes in height or text placement. Every mode gives a field one boundary cue at 3:1 or better: a full `neutral-a9` border in bordered, and a `neutral-a9` bottom line (`--vds-field-indicator`) in the other modes. Semantic focus, invalid and selection cues remain visible. Explicit component variants such as outline and ghost are deliberate overrides.

Bordered mode uses step 6 on containers, which is decorative and not a claim of WCAG boundary contrast, and `neutral-a9` on controls. An explicit field outline retains its border in every mode. Increased contrast preferences restore stronger boundaries; forced colors uses system colors. Glass and liquid glass resolve to the tonal values with a container border when transparency is reduced, contrast is increased, colors are forced, or backdrop blur is unsupported.

Use `data-field-tone="strong"` on a field or group for a transparent fill that retains its surrounding color. It deepens a light container and lifts a dark one. Nested `data-field-tone="default"` restores the current appearance's resting field fill. The attribute works across Input, NumberInput, PhoneInput, Select, Combobox, DateField, Textarea, TagInput and OTP. Theme, appearance and tone boundaries can nest in either order; light, dark and OLED colors resolve locally. Custom host colors still need their own contrast assessment.

Cards and persistent panels use `--vds-surface-bg`, `--vds-surface-border` and `--vds-surface-shadow`. Menus and temporary panels use `--vds-overlay-bg` and `--vds-overlay-shadow`; navigation uses `--vds-navigation-bg`. A tonal layer must remain distinguishable from the layer behind it. Content separators and semantic indicators are not decorative container borders and retain their colors.

Scoped styles also work on a container. Portalled content is outside that container's CSS inheritance, so apply the same attribute to the portalled content, or put the mode on the document root. The comparison example in Introduction demonstrates this.

Nested default Cards use progressively distinct surface tones. Their corner budget follows the actual parent radius and inset, with a mode-specific minimum and explicit overrides respected; see [nested surfaces](./nested-surfaces.md).

ScrollArea defaults to `type="smart"`. Only overflowing axes have a track; scroll activity, pointer hover or keyboard focus reveals it. After 900ms idle outside hover/focus it fades away. Tracks overlay the viewport, avoiding layout shifts. Use `viewportRef` for scroll restoration and `viewportProps` for native viewport attributes/events. Existing auto/always/scroll/hover modes remain available. High contrast mode keeps tracks visible.

Native overflow areas (textareas, code, editors and menu lists) also hide their themed thumb while idle on desktop and reveal it on hover or keyboard focus. Touch retains the platform scrollbar behavior. High contrast mode preserves visibility. Use ScrollArea when scroll-activity timing and an inset overlay track are needed.

Stack uses native flex gap so component margin resets and hidden form controls cannot erase the spacing between fields.

Validation: field surface comparison, nested-card geometry and smart-scroll browser fixtures are under `apps/docs/tests`; they complement the native form compatibility audit. Appearance is validated in Chromium; native Safari password-manager behavior still requires the consuming application and a real saved credential.

```