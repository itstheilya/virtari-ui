## packages/tokens/src/colors.css

```css
/* Colors — four-tier architecture. */

/*
 * Sub-layer order within `tokens` (the top-level order lives in
 * packages/core/src/layers.css). Declared up-front — a `@layer` statement is
 * allowed before `@import` — so the order holds regardless of import order:
 *
 *   tokens.base    raw primitive scales (neutral, intents, alphas)
 *   tokens.brand   [data-brand="…"] primitive overrides
 *   tokens         (implicit sub-layer, ordered LAST) semantic aliases
 *
 * Why this matters: rules placed directly in a parent layer form an implicit
 * sub-layer that CSS orders AFTER every named sub-layer. When the base scales
 * lived in bare `@layer tokens`, that implicit sub-layer outranked
 * `tokens.brand`, so on a single element that is both `:root` and
 * `[data-brand]` (i.e. `<html data-brand="x">`) the base declaration always
 * won and brand overrides silently did nothing — layer order beats
 * specificity. Naming the base sub-layer and ordering it before `tokens.brand`
 * makes `[data-brand]` overrides win on the same element, in light and dark.
 */
@layer tokens.base, tokens.brand;

@import "./colors/primitives.css";
@import "./brands/index.css";
@import "./colors/semantic.css";
@import "./colors/aliases.css";

```

## packages/tokens/src/colors/primitives/neutral.css

```css
@layer tokens.base {
  /*
   * Neutral 12-step scale: "Virtari Slate".
   *
   * One gray family for the whole system. Every step shares one hue, which
   * defaults to the primary hue (292) so grays and brand color sit together.
   * Chroma is low at both ends and peaks in the middle steps: backgrounds
   * stay clean, borders and secondary text carry a little of the brand.
   *
   * Step roles: 1-2 canvas and surfaces, 3-5 component fills, 6-8 borders,
   * 9-10 solids and 3:1 marks, 11-12 text.
   *
   * Brands retint every gray with two numbers and nothing else:
   *   --vds-neutral-hue     the hue angle (set it to the brand primary hue)
   *   --vds-neutral-chroma  0 = pure gray, 1 = the base curve, 1.2 = default, keep it at or below 1.5
   * Do not build a surface by mixing a gray with primary; pick a step.
   */

  :root,
  [data-theme="light"] {
    --vds-neutral-hue: 292;
    --vds-neutral-chroma: 1.2;

    /* Absolute anchors for alpha primitives, shadows and scrims. */
    --vds-color-white: oklch(1 0 0);
    --vds-color-black: oklch(0 0 0);

    --vds-color-neutral-1:  oklch(0.990 calc(0.002 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-2:  oklch(0.975 calc(0.004 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-3:  oklch(0.950 calc(0.006 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-4:  oklch(0.925 calc(0.008 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-5:  oklch(0.895 calc(0.010 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-6:  oklch(0.860 calc(0.012 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-7:  oklch(0.810 calc(0.014 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-8:  oklch(0.735 calc(0.017 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-9:  oklch(0.580 calc(0.020 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-10: oklch(0.530 calc(0.020 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-11: oklch(0.440 calc(0.018 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-12: oklch(0.200 calc(0.015 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
  }

  [data-theme="dark"] {
    --vds-color-neutral-1:  oklch(0.178 calc(0.008 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-2:  oklch(0.210 calc(0.009 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-3:  oklch(0.245 calc(0.010 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-4:  oklch(0.275 calc(0.011 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-5:  oklch(0.305 calc(0.012 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-6:  oklch(0.345 calc(0.013 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-7:  oklch(0.395 calc(0.014 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-8:  oklch(0.460 calc(0.015 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-9:  oklch(0.530 calc(0.016 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-10: oklch(0.585 calc(0.016 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-11: oklch(0.780 calc(0.012 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-12: oklch(0.940 calc(0.006 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
  }

  /* OLED keeps the dark ladder and puts the canvas on pure black. */
  [data-theme="dark-oled"] {
    --vds-color-neutral-1:  oklch(0 0 0);
    --vds-color-neutral-2:  oklch(0.150 calc(0.008 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-3:  oklch(0.200 calc(0.010 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-4:  oklch(0.245 calc(0.011 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-5:  oklch(0.285 calc(0.012 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-6:  oklch(0.330 calc(0.013 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-7:  oklch(0.385 calc(0.014 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-8:  oklch(0.455 calc(0.015 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-9:  oklch(0.525 calc(0.016 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-10: oklch(0.585 calc(0.016 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-11: oklch(0.780 calc(0.012 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
    --vds-color-neutral-12: oklch(0.950 calc(0.006 * var(--vds-neutral-chroma)) var(--vds-neutral-hue));
  }
}

```

## packages/tokens/src/colors/primitives/intents.css

```css
@layer tokens.base {
  /*
   * ── Intent 12-step solid scales ──
   *
   * Same step semantics as neutral.css. Each intent has a dedicated hue
   * tuned for its role (primary CTAs, status indicators, accents).
   *
   *   primary  violet  h=292  brand action
   *   success  green   h=155  positive feedback
   *   warning  amber   h=85   caution (intentionally bright)
   *   danger   red     h=25   destructive / error
   *   info     cyan    h=210  informational
   *   accent   lime    h=130  highlight, bright solid with dark ink
   *
   * Brand themes override these in packages/tokens/src/brands/*.css.
   */

  :root,
  [data-theme="light"] {
    /* ── Primary (ultraviolet) — light ──
     * Chroma peaks at step 9 (the solid) and falls toward step 12. Steps
     * 4 to 8 carry the most chroma that hue 292 can hold in sRGB at their
     * lightness. White on step 9 measures 6.4:1.
     */
    --vds-color-primary-1:  oklch(0.985 0.007 292);
    --vds-color-primary-2:  oklch(0.970 0.014 292);
    --vds-color-primary-3:  oklch(0.940 0.027 292);
    --vds-color-primary-4:  oklch(0.905 0.050 292);
    --vds-color-primary-5:  oklch(0.870 0.066 292);
    --vds-color-primary-6:  oklch(0.825 0.093 292);
    --vds-color-primary-7:  oklch(0.770 0.127 292);
    --vds-color-primary-8:  oklch(0.700 0.169 292);
    --vds-color-primary-9:  oklch(0.520 0.270 292);
    --vds-color-primary-10: oklch(0.470 0.261 292);
    --vds-color-primary-11: oklch(0.420 0.234 292);
    --vds-color-primary-12: oklch(0.260 0.150 292);

    /* ── Success (green) — light ── */
    --vds-color-success-1:  oklch(0.985 0.005 155);
    --vds-color-success-2:  oklch(0.970 0.012 155);
    --vds-color-success-3:  oklch(0.945 0.022 155);
    --vds-color-success-4:  oklch(0.910 0.040 155);
    --vds-color-success-5:  oklch(0.875 0.065 155);
    --vds-color-success-6:  oklch(0.825 0.095 155);
    --vds-color-success-7:  oklch(0.770 0.125 155);
    --vds-color-success-8:  oklch(0.700 0.155 155);
    --vds-color-success-9:  oklch(0.535 0.170 155);
    --vds-color-success-10: oklch(0.500 0.165 155);
    --vds-color-success-11: oklch(0.430 0.140 155);
    --vds-color-success-12: oklch(0.235 0.090 155);

    /* ── Warning (amber) — light ── */
    --vds-color-warning-1:  oklch(0.985 0.005 85);
    --vds-color-warning-2:  oklch(0.975 0.012 85);
    --vds-color-warning-3:  oklch(0.950 0.025 85);
    --vds-color-warning-4:  oklch(0.920 0.045 85);
    --vds-color-warning-5:  oklch(0.885 0.075 85);
    --vds-color-warning-6:  oklch(0.835 0.110 85);
    --vds-color-warning-7:  oklch(0.785 0.140 85);
    --vds-color-warning-8:  oklch(0.725 0.160 85);
    --vds-color-warning-9:  oklch(0.700 0.165 85);
    --vds-color-warning-10: oklch(0.650 0.155 85);
    --vds-color-warning-11: oklch(0.500 0.130 85);
    --vds-color-warning-12: oklch(0.300 0.080 85);

    /* ── Danger (red) — light ── */
    --vds-color-danger-1:  oklch(0.985 0.005 25);
    --vds-color-danger-2:  oklch(0.970 0.012 25);
    --vds-color-danger-3:  oklch(0.945 0.025 25);
    --vds-color-danger-4:  oklch(0.910 0.045 25);
    --vds-color-danger-5:  oklch(0.870 0.075 25);
    --vds-color-danger-6:  oklch(0.820 0.110 25);
    --vds-color-danger-7:  oklch(0.760 0.150 25);
    --vds-color-danger-8:  oklch(0.690 0.180 25);
    --vds-color-danger-9:  oklch(0.555 0.200 25);
    --vds-color-danger-10: oklch(0.500 0.195 25);
    --vds-color-danger-11: oklch(0.450 0.170 25);
    --vds-color-danger-12: oklch(0.260 0.110 25);

    /* ── Info (cyan) — light ── */
    --vds-color-info-1:  oklch(0.985 0.005 210);
    --vds-color-info-2:  oklch(0.970 0.012 210);
    --vds-color-info-3:  oklch(0.945 0.025 210);
    --vds-color-info-4:  oklch(0.910 0.040 210);
    --vds-color-info-5:  oklch(0.870 0.060 210);
    --vds-color-info-6:  oklch(0.820 0.085 210);
    --vds-color-info-7:  oklch(0.755 0.105 210);
    --vds-color-info-8:  oklch(0.685 0.125 210);
    --vds-color-info-9:  oklch(0.535 0.140 210);
    --vds-color-info-10: oklch(0.500 0.135 210);
    --vds-color-info-11: oklch(0.430 0.115 210);
    --vds-color-info-12: oklch(0.250 0.075 210);

    /* ── Accent (lime) — light ── */
    --vds-color-accent-1:  oklch(0.985 0.005 130);
    --vds-color-accent-2:  oklch(0.970 0.011 130);
    --vds-color-accent-3:  oklch(0.940 0.021 130);
    --vds-color-accent-4:  oklch(0.905 0.042 130);
    --vds-color-accent-5:  oklch(0.870 0.073 130);
    --vds-color-accent-6:  oklch(0.825 0.116 130);
    --vds-color-accent-7:  oklch(0.770 0.158 130);
    --vds-color-accent-8:  oklch(0.700 0.187 130);
    --vds-color-accent-9:  oklch(0.860 0.210 130);
    --vds-color-accent-10: oklch(0.810 0.210 130);
    --vds-color-accent-11: oklch(0.460 0.116 130);
    --vds-color-accent-12: oklch(0.250 0.063 130);
  }

  /* Intent solids — dark mode */
  [data-theme="dark"],
  [data-theme="dark-oled"] {
    /* Primary */
    --vds-color-primary-1:  oklch(0.190 0.027 292);
    --vds-color-primary-2:  oklch(0.215 0.047 292);
    --vds-color-primary-3:  oklch(0.245 0.081 292);
    --vds-color-primary-4:  oklch(0.275 0.115 292);
    --vds-color-primary-5:  oklch(0.310 0.149 292);
    --vds-color-primary-6:  oklch(0.355 0.182 292);
    --vds-color-primary-7:  oklch(0.420 0.216 292);
    --vds-color-primary-8:  oklch(0.500 0.243 292);
    --vds-color-primary-9:  oklch(0.580 0.250 292);
    --vds-color-primary-10: oklch(0.670 0.190 292);
    --vds-color-primary-11: oklch(0.780 0.120 292);
    --vds-color-primary-12: oklch(0.910 0.044 292);

    /* Success */
    --vds-color-success-1:  oklch(0.180 0.018 155);
    --vds-color-success-2:  oklch(0.205 0.030 155);
    --vds-color-success-3:  oklch(0.235 0.050 155);
    --vds-color-success-4:  oklch(0.265 0.070 155);
    --vds-color-success-5:  oklch(0.300 0.090 155);
    --vds-color-success-6:  oklch(0.345 0.110 155);
    --vds-color-success-7:  oklch(0.405 0.130 155);
    --vds-color-success-8:  oklch(0.485 0.155 155);
    --vds-color-success-9:  oklch(0.535 0.170 155);
    --vds-color-success-10: oklch(0.660 0.165 155);
    --vds-color-success-11: oklch(0.755 0.150 155);
    --vds-color-success-12: oklch(0.905 0.080 155);

    /* Warning */
    --vds-color-warning-1:  oklch(0.180 0.020 85);
    --vds-color-warning-2:  oklch(0.205 0.035 85);
    --vds-color-warning-3:  oklch(0.240 0.055 85);
    --vds-color-warning-4:  oklch(0.275 0.075 85);
    --vds-color-warning-5:  oklch(0.315 0.095 85);
    --vds-color-warning-6:  oklch(0.360 0.115 85);
    --vds-color-warning-7:  oklch(0.420 0.135 85);
    --vds-color-warning-8:  oklch(0.495 0.150 85);
    --vds-color-warning-9:  oklch(0.700 0.155 85);
    --vds-color-warning-10: oklch(0.745 0.150 85);
    --vds-color-warning-11: oklch(0.815 0.140 85);
    --vds-color-warning-12: oklch(0.925 0.085 85);

    /* Danger */
    --vds-color-danger-1:  oklch(0.190 0.020 25);
    --vds-color-danger-2:  oklch(0.215 0.035 25);
    --vds-color-danger-3:  oklch(0.245 0.055 25);
    --vds-color-danger-4:  oklch(0.275 0.080 25);
    --vds-color-danger-5:  oklch(0.310 0.105 25);
    --vds-color-danger-6:  oklch(0.355 0.130 25);
    --vds-color-danger-7:  oklch(0.420 0.155 25);
    --vds-color-danger-8:  oklch(0.500 0.180 25);
    --vds-color-danger-9:  oklch(0.585 0.200 25);
    --vds-color-danger-10: oklch(0.670 0.195 25);
    --vds-color-danger-11: oklch(0.792 0.155 25);
    --vds-color-danger-12: oklch(0.910 0.085 25);

    /* Info */
    --vds-color-info-1:  oklch(0.185 0.015 210);
    --vds-color-info-2:  oklch(0.210 0.025 210);
    --vds-color-info-3:  oklch(0.240 0.045 210);
    --vds-color-info-4:  oklch(0.270 0.060 210);
    --vds-color-info-5:  oklch(0.305 0.080 210);
    --vds-color-info-6:  oklch(0.350 0.095 210);
    --vds-color-info-7:  oklch(0.410 0.115 210);
    --vds-color-info-8:  oklch(0.490 0.135 210);
    --vds-color-info-9:  oklch(0.535 0.140 210);
    --vds-color-info-10: oklch(0.670 0.135 210);
    --vds-color-info-11: oklch(0.760 0.120 210);
    --vds-color-info-12: oklch(0.905 0.075 210);

    /* Accent */
    --vds-color-accent-1:  oklch(0.190 0.021 130);
    --vds-color-accent-2:  oklch(0.215 0.037 130);
    --vds-color-accent-3:  oklch(0.245 0.063 130);
    --vds-color-accent-4:  oklch(0.275 0.077 130);
    --vds-color-accent-5:  oklch(0.310 0.084 130);
    --vds-color-accent-6:  oklch(0.355 0.098 130);
    --vds-color-accent-7:  oklch(0.420 0.112 130);
    --vds-color-accent-8:  oklch(0.500 0.133 130);
    --vds-color-accent-9:  oklch(0.860 0.210 130);
    --vds-color-accent-10: oklch(0.900 0.189 130);
    --vds-color-accent-11: oklch(0.860 0.189 130);
    --vds-color-accent-12: oklch(0.950 0.084 130);
  }

  /*
   * OLED variant — drop step 1 of every intent to match pure-black canvas.
   * Without this, intent step-1 (L≈0.19) on OLED neutral-1 (L=0) produces
   * visible banding. Step 2+ keep the regular dark ladder.
   */
  [data-theme="dark-oled"] {
    --vds-color-primary-1: oklch(0.080 0.015 292);
    --vds-color-success-1: oklch(0.075 0.012 155);
    --vds-color-warning-1: oklch(0.080 0.015 85);
    --vds-color-danger-1:  oklch(0.080 0.015 25);
    --vds-color-info-1:    oklch(0.075 0.012 210);
    --vds-color-accent-1:  oklch(0.080 0.015 130);
  }
}

```

## packages/tokens/src/colors/primitives/alphas.css

```css
@layer tokens.base {
  /*
   * ── Three alpha families ──
   *
   * 1. black-a*   ALWAYS black, regardless of theme.
   *               Use for: shadows, modal scrims, dialog overlays.
   *
   * 2. white-a*   ALWAYS white, regardless of theme.
   *               Use for: glass/frost overlays on media, highlights on
   *               dark hero sections, ripples on dark buttons.
   *
   * 3. neutral-a* ADAPTIVE — black tint in light, white tint in dark.
   *               Use for: ghost button hover, dividers on colored panels,
   *               interactive overlays where the parent bg is unknown.
   *
   * Plus per-intent alpha (primary-a1..12, …) derived from the intent's
   * own solid-9 step via color-mix. Because the derivation goes through
   * the runtime primitive, brand themes that override --vds-color-{intent}-9
   * automatically flow through every alpha step — no per-brand alpha
   * overrides required.
   */

  :root,
  [data-theme] {
    /* ─── Black alpha (always black) ─── */
    --vds-color-black-a1:  oklch(0 0 0 / 0.05);
    --vds-color-black-a2:  oklch(0 0 0 / 0.10);
    --vds-color-black-a3:  oklch(0 0 0 / 0.15);
    --vds-color-black-a4:  oklch(0 0 0 / 0.20);
    --vds-color-black-a5:  oklch(0 0 0 / 0.30);
    --vds-color-black-a6:  oklch(0 0 0 / 0.40);
    --vds-color-black-a7:  oklch(0 0 0 / 0.50);
    --vds-color-black-a8:  oklch(0 0 0 / 0.60);
    --vds-color-black-a9:  oklch(0 0 0 / 0.70);
    --vds-color-black-a10: oklch(0 0 0 / 0.80);
    --vds-color-black-a11: oklch(0 0 0 / 0.90);
    --vds-color-black-a12: oklch(0 0 0 / 0.95);

    /* ─── White alpha (always white) ─── */
    --vds-color-white-a1:  oklch(1 0 0 / 0.05);
    --vds-color-white-a2:  oklch(1 0 0 / 0.10);
    --vds-color-white-a3:  oklch(1 0 0 / 0.15);
    --vds-color-white-a4:  oklch(1 0 0 / 0.20);
    --vds-color-white-a5:  oklch(1 0 0 / 0.30);
    --vds-color-white-a6:  oklch(1 0 0 / 0.40);
    --vds-color-white-a7:  oklch(1 0 0 / 0.50);
    --vds-color-white-a8:  oklch(1 0 0 / 0.60);
    --vds-color-white-a9:  oklch(1 0 0 / 0.70);
    --vds-color-white-a10: oklch(1 0 0 / 0.80);
    --vds-color-white-a11: oklch(1 0 0 / 0.90);
    --vds-color-white-a12: oklch(1 0 0 / 0.95);

    /* Fills and quiet lines (a1 to a8) use a slate ink so they land on the
       solid neutral steps instead of a warmer gray: a3 over step 1 is step 3,
       a4 is step 4. a9 to a12 stay black because they carry the 3:1 and text
       contrast guarantees, and a tinted ink would cost them about 0.3:1. */
    --vds-neutral-alpha-ink: 0.2 calc(0.08 * var(--vds-neutral-chroma)) var(--vds-neutral-hue);

    /* ─── Neutral alpha — light (black tint, industry-tuned) ─── */
    --vds-color-neutral-a1:  oklch(var(--vds-neutral-alpha-ink) / 0.012);
    --vds-color-neutral-a2:  oklch(var(--vds-neutral-alpha-ink) / 0.024);
    --vds-color-neutral-a3:  oklch(var(--vds-neutral-alpha-ink) / 0.059);
    --vds-color-neutral-a4:  oklch(var(--vds-neutral-alpha-ink) / 0.090);
    --vds-color-neutral-a5:  oklch(var(--vds-neutral-alpha-ink) / 0.122);
    --vds-color-neutral-a6:  oklch(var(--vds-neutral-alpha-ink) / 0.149);
    --vds-color-neutral-a7:  oklch(var(--vds-neutral-alpha-ink) / 0.192);
    --vds-color-neutral-a8:  oklch(var(--vds-neutral-alpha-ink) / 0.267);
    --vds-color-neutral-a9:  oklch(0 0 0 / 0.447);
    --vds-color-neutral-a10: oklch(0 0 0 / 0.486);
    --vds-color-neutral-a11: oklch(0 0 0 / 0.608);
    --vds-color-neutral-a12: oklch(0 0 0 / 0.875);

    /* ─── Per-intent alpha — derived via color-mix from intent-9.
         Brand-safe: re-theming --vds-color-{intent}-9 propagates. ─── */
    --vds-color-primary-a1:  color-mix(in oklch, var(--vds-color-primary-9)  2%, transparent);
    --vds-color-primary-a2:  color-mix(in oklch, var(--vds-color-primary-9)  4%, transparent);
    --vds-color-primary-a3:  color-mix(in oklch, var(--vds-color-primary-9)  8%, transparent);
    --vds-color-primary-a4:  color-mix(in oklch, var(--vds-color-primary-9) 12%, transparent);
    --vds-color-primary-a5:  color-mix(in oklch, var(--vds-color-primary-9) 16%, transparent);
    --vds-color-primary-a6:  color-mix(in oklch, var(--vds-color-primary-9) 20%, transparent);
    --vds-color-primary-a7:  color-mix(in oklch, var(--vds-color-primary-9) 26%, transparent);
    --vds-color-primary-a8:  color-mix(in oklch, var(--vds-color-primary-9) 35%, transparent);
    --vds-color-primary-a9:  color-mix(in oklch, var(--vds-color-primary-9) 55%, transparent);
    --vds-color-primary-a10: color-mix(in oklch, var(--vds-color-primary-9) 62%, transparent);
    --vds-color-primary-a11: color-mix(in oklch, var(--vds-color-primary-9) 73%, transparent);
    --vds-color-primary-a12: color-mix(in oklch, var(--vds-color-primary-9) 91%, transparent);

    --vds-color-success-a1:  color-mix(in oklch, var(--vds-color-success-9)  2%, transparent);
    --vds-color-success-a2:  color-mix(in oklch, var(--vds-color-success-9)  4%, transparent);
    --vds-color-success-a3:  color-mix(in oklch, var(--vds-color-success-9)  8%, transparent);
    --vds-color-success-a4:  color-mix(in oklch, var(--vds-color-success-9) 12%, transparent);
    --vds-color-success-a5:  color-mix(in oklch, var(--vds-color-success-9) 16%, transparent);
    --vds-color-success-a6:  color-mix(in oklch, var(--vds-color-success-9) 20%, transparent);
    --vds-color-success-a7:  color-mix(in oklch, var(--vds-color-success-9) 26%, transparent);
    --vds-color-success-a8:  color-mix(in oklch, var(--vds-color-success-9) 35%, transparent);
    --vds-color-success-a9:  color-mix(in oklch, var(--vds-color-success-9) 55%, transparent);
    --vds-color-success-a10: color-mix(in oklch, var(--vds-color-success-9) 62%, transparent);
    --vds-color-success-a11: color-mix(in oklch, var(--vds-color-success-9) 73%, transparent);
    --vds-color-success-a12: color-mix(in oklch, var(--vds-color-success-9) 91%, transparent);

    --vds-color-warning-a1:  color-mix(in oklch, var(--vds-color-warning-9)  3%, transparent);
    --vds-color-warning-a2:  color-mix(in oklch, var(--vds-color-warning-9)  6%, transparent);
    --vds-color-warning-a3:  color-mix(in oklch, var(--vds-color-warning-9) 11%, transparent);
    --vds-color-warning-a4:  color-mix(in oklch, var(--vds-color-warning-9) 16%, transparent);
    --vds-color-warning-a5:  color-mix(in oklch, var(--vds-color-warning-9) 22%, transparent);
    --vds-color-warning-a6:  color-mix(in oklch, var(--vds-color-warning-9) 28%, transparent);
    --vds-color-warning-a7:  color-mix(in oklch, var(--vds-color-warning-9) 36%, transparent);
    --vds-color-warning-a8:  color-mix(in oklch, var(--vds-color-warning-9) 47%, transparent);
    --vds-color-warning-a9:  color-mix(in oklch, var(--vds-color-warning-9) 70%, transparent);
    --vds-color-warning-a10: color-mix(in oklch, var(--vds-color-warning-9) 77%, transparent);
    --vds-color-warning-a11: color-mix(in oklch, var(--vds-color-warning-9) 86%, transparent);
    --vds-color-warning-a12: color-mix(in oklch, var(--vds-color-warning-9) 95%, transparent);

    --vds-color-danger-a1:  color-mix(in oklch, var(--vds-color-danger-9)  2%, transparent);
    --vds-color-danger-a2:  color-mix(in oklch, var(--vds-color-danger-9)  4%, transparent);
    --vds-color-danger-a3:  color-mix(in oklch, var(--vds-color-danger-9)  8%, transparent);
    --vds-color-danger-a4:  color-mix(in oklch, var(--vds-color-danger-9) 12%, transparent);
    --vds-color-danger-a5:  color-mix(in oklch, var(--vds-color-danger-9) 16%, transparent);
    --vds-color-danger-a6:  color-mix(in oklch, var(--vds-color-danger-9) 20%, transparent);
    --vds-color-danger-a7:  color-mix(in oklch, var(--vds-color-danger-9) 26%, transparent);
    --vds-color-danger-a8:  color-mix(in oklch, var(--vds-color-danger-9) 35%, transparent);
    --vds-color-danger-a9:  color-mix(in oklch, var(--vds-color-danger-9) 55%, transparent);
    --vds-color-danger-a10: color-mix(in oklch, var(--vds-color-danger-9) 62%, transparent);
    --vds-color-danger-a11: color-mix(in oklch, var(--vds-color-danger-9) 73%, transparent);
    --vds-color-danger-a12: color-mix(in oklch, var(--vds-color-danger-9) 91%, transparent);

    --vds-color-info-a1:  color-mix(in oklch, var(--vds-color-info-9)  2%, transparent);
    --vds-color-info-a2:  color-mix(in oklch, var(--vds-color-info-9)  4%, transparent);
    --vds-color-info-a3:  color-mix(in oklch, var(--vds-color-info-9)  8%, transparent);
    --vds-color-info-a4:  color-mix(in oklch, var(--vds-color-info-9) 12%, transparent);
    --vds-color-info-a5:  color-mix(in oklch, var(--vds-color-info-9) 16%, transparent);
    --vds-color-info-a6:  color-mix(in oklch, var(--vds-color-info-9) 20%, transparent);
    --vds-color-info-a7:  color-mix(in oklch, var(--vds-color-info-9) 26%, transparent);
    --vds-color-info-a8:  color-mix(in oklch, var(--vds-color-info-9) 35%, transparent);
    --vds-color-info-a9:  color-mix(in oklch, var(--vds-color-info-9) 55%, transparent);
    --vds-color-info-a10: color-mix(in oklch, var(--vds-color-info-9) 62%, transparent);
    --vds-color-info-a11: color-mix(in oklch, var(--vds-color-info-9) 73%, transparent);
    --vds-color-info-a12: color-mix(in oklch, var(--vds-color-info-9) 91%, transparent);

    --vds-color-accent-a1:  color-mix(in oklch, var(--vds-color-accent-9)  3%, transparent);
    --vds-color-accent-a2:  color-mix(in oklch, var(--vds-color-accent-9)  6%, transparent);
    --vds-color-accent-a3:  color-mix(in oklch, var(--vds-color-accent-9) 11%, transparent);
    --vds-color-accent-a4:  color-mix(in oklch, var(--vds-color-accent-9) 16%, transparent);
    --vds-color-accent-a5:  color-mix(in oklch, var(--vds-color-accent-9) 22%, transparent);
    --vds-color-accent-a6:  color-mix(in oklch, var(--vds-color-accent-9) 28%, transparent);
    --vds-color-accent-a7:  color-mix(in oklch, var(--vds-color-accent-9) 36%, transparent);
    --vds-color-accent-a8:  color-mix(in oklch, var(--vds-color-accent-9) 47%, transparent);
    --vds-color-accent-a9:  color-mix(in oklch, var(--vds-color-accent-9) 70%, transparent);
    --vds-color-accent-a10: color-mix(in oklch, var(--vds-color-accent-9) 77%, transparent);
    --vds-color-accent-a11: color-mix(in oklch, var(--vds-color-accent-9) 86%, transparent);
    --vds-color-accent-a12: color-mix(in oklch, var(--vds-color-accent-9) 95%, transparent);
  }

  [data-theme="dark"],
  [data-theme="dark-oled"] {
    /* Neutral alpha — dark (white tint, industry-tuned) */
    --vds-color-neutral-a1:  oklch(1 0 0 / 0.000);
    --vds-color-neutral-a2:  oklch(1 0 0 / 0.035);
    --vds-color-neutral-a3:  oklch(1 0 0 / 0.070);
    --vds-color-neutral-a4:  oklch(1 0 0 / 0.110);
    --vds-color-neutral-a5:  oklch(1 0 0 / 0.130);
    --vds-color-neutral-a6:  oklch(1 0 0 / 0.170);
    --vds-color-neutral-a7:  oklch(1 0 0 / 0.230);
    --vds-color-neutral-a8:  oklch(1 0 0 / 0.330);
    --vds-color-neutral-a9:  oklch(1 0 0 / 0.390);
    --vds-color-neutral-a10: oklch(1 0 0 / 0.520);
    --vds-color-neutral-a11: oklch(1 0 0 / 0.690);
    --vds-color-neutral-a12: oklch(1 0 0 / 0.930);

    /* Per-intent alpha — dark: slightly higher opacity steps for vividness.
       Still color-mix-derived, still brand-safe. */
    --vds-color-primary-a1:  color-mix(in oklch, var(--vds-color-primary-9)  3%, transparent);
    --vds-color-primary-a2:  color-mix(in oklch, var(--vds-color-primary-9)  6%, transparent);
    --vds-color-primary-a3:  color-mix(in oklch, var(--vds-color-primary-9) 11%, transparent);
    --vds-color-primary-a4:  color-mix(in oklch, var(--vds-color-primary-9) 16%, transparent);
    --vds-color-primary-a5:  color-mix(in oklch, var(--vds-color-primary-9) 22%, transparent);
    --vds-color-primary-a6:  color-mix(in oklch, var(--vds-color-primary-9) 28%, transparent);
    --vds-color-primary-a7:  color-mix(in oklch, var(--vds-color-primary-9) 36%, transparent);
    --vds-color-primary-a8:  color-mix(in oklch, var(--vds-color-primary-9) 47%, transparent);
    --vds-color-primary-a9:  color-mix(in oklch, var(--vds-color-primary-9) 70%, transparent);
    --vds-color-primary-a10: color-mix(in oklch, var(--vds-color-primary-9) 77%, transparent);
    --vds-color-primary-a11: color-mix(in oklch, var(--vds-color-primary-9) 86%, transparent);
    --vds-color-primary-a12: color-mix(in oklch, var(--vds-color-primary-9) 95%, transparent);

    --vds-color-success-a1:  color-mix(in oklch, var(--vds-color-success-9)  3%, transparent);
    --vds-color-success-a2:  color-mix(in oklch, var(--vds-color-success-9)  6%, transparent);
    --vds-color-success-a3:  color-mix(in oklch, var(--vds-color-success-9) 11%, transparent);
    --vds-color-success-a4:  color-mix(in oklch, var(--vds-color-success-9) 16%, transparent);
    --vds-color-success-a5:  color-mix(in oklch, var(--vds-color-success-9) 22%, transparent);
    --vds-color-success-a6:  color-mix(in oklch, var(--vds-color-success-9) 28%, transparent);
    --vds-color-success-a7:  color-mix(in oklch, var(--vds-color-success-9) 36%, transparent);
    --vds-color-success-a8:  color-mix(in oklch, var(--vds-color-success-9) 47%, transparent);
    --vds-color-success-a9:  color-mix(in oklch, var(--vds-color-success-9) 70%, transparent);
    --vds-color-success-a10: color-mix(in oklch, var(--vds-color-success-9) 77%, transparent);
    --vds-color-success-a11: color-mix(in oklch, var(--vds-color-success-9) 86%, transparent);
    --vds-color-success-a12: color-mix(in oklch, var(--vds-color-success-9) 95%, transparent);

    --vds-color-warning-a1:  color-mix(in oklch, var(--vds-color-warning-9)  4%, transparent);
    --vds-color-warning-a2:  color-mix(in oklch, var(--vds-color-warning-9)  8%, transparent);
    --vds-color-warning-a3:  color-mix(in oklch, var(--vds-color-warning-9) 14%, transparent);
    --vds-color-warning-a4:  color-mix(in oklch, var(--vds-color-warning-9) 20%, transparent);
    --vds-color-warning-a5:  color-mix(in oklch, var(--vds-color-warning-9) 28%, transparent);
    --vds-color-warning-a6:  color-mix(in oklch, var(--vds-color-warning-9) 36%, transparent);
    --vds-color-warning-a7:  color-mix(in oklch, var(--vds-color-warning-9) 45%, transparent);
    --vds-color-warning-a8:  color-mix(in oklch, var(--vds-color-warning-9) 56%, transparent);
    --vds-color-warning-a9:  color-mix(in oklch, var(--vds-color-warning-9) 80%, transparent);
    --vds-color-warning-a10: color-mix(in oklch, var(--vds-color-warning-9) 86%, transparent);
    --vds-color-warning-a11: color-mix(in oklch, var(--vds-color-warning-9) 92%, transparent);
    --vds-color-warning-a12: color-mix(in oklch, var(--vds-color-warning-9) 97%, transparent);

    --vds-color-danger-a1:  color-mix(in oklch, var(--vds-color-danger-9)  3%, transparent);
    --vds-color-danger-a2:  color-mix(in oklch, var(--vds-color-danger-9)  6%, transparent);
    --vds-color-danger-a3:  color-mix(in oklch, var(--vds-color-danger-9) 11%, transparent);
    --vds-color-danger-a4:  color-mix(in oklch, var(--vds-color-danger-9) 16%, transparent);
    --vds-color-danger-a5:  color-mix(in oklch, var(--vds-color-danger-9) 22%, transparent);
    --vds-color-danger-a6:  color-mix(in oklch, var(--vds-color-danger-9) 28%, transparent);
    --vds-color-danger-a7:  color-mix(in oklch, var(--vds-color-danger-9) 36%, transparent);
    --vds-color-danger-a8:  color-mix(in oklch, var(--vds-color-danger-9) 47%, transparent);
    --vds-color-danger-a9:  color-mix(in oklch, var(--vds-color-danger-9) 70%, transparent);
    --vds-color-danger-a10: color-mix(in oklch, var(--vds-color-danger-9) 77%, transparent);
    --vds-color-danger-a11: color-mix(in oklch, var(--vds-color-danger-9) 86%, transparent);
    --vds-color-danger-a12: color-mix(in oklch, var(--vds-color-danger-9) 95%, transparent);

    --vds-color-info-a1:  color-mix(in oklch, var(--vds-color-info-9)  3%, transparent);
    --vds-color-info-a2:  color-mix(in oklch, var(--vds-color-info-9)  6%, transparent);
    --vds-color-info-a3:  color-mix(in oklch, var(--vds-color-info-9) 11%, transparent);
    --vds-color-info-a4:  color-mix(in oklch, var(--vds-color-info-9) 16%, transparent);
    --vds-color-info-a5:  color-mix(in oklch, var(--vds-color-info-9) 22%, transparent);
    --vds-color-info-a6:  color-mix(in oklch, var(--vds-color-info-9) 28%, transparent);
    --vds-color-info-a7:  color-mix(in oklch, var(--vds-color-info-9) 36%, transparent);
    --vds-color-info-a8:  color-mix(in oklch, var(--vds-color-info-9) 47%, transparent);
    --vds-color-info-a9:  color-mix(in oklch, var(--vds-color-info-9) 70%, transparent);
    --vds-color-info-a10: color-mix(in oklch, var(--vds-color-info-9) 77%, transparent);
    --vds-color-info-a11: color-mix(in oklch, var(--vds-color-info-9) 86%, transparent);
    --vds-color-info-a12: color-mix(in oklch, var(--vds-color-info-9) 95%, transparent);

    --vds-color-accent-a1:  color-mix(in oklch, var(--vds-color-accent-9)  4%, transparent);
    --vds-color-accent-a2:  color-mix(in oklch, var(--vds-color-accent-9)  8%, transparent);
    --vds-color-accent-a3:  color-mix(in oklch, var(--vds-color-accent-9) 14%, transparent);
    --vds-color-accent-a4:  color-mix(in oklch, var(--vds-color-accent-9) 20%, transparent);
    --vds-color-accent-a5:  color-mix(in oklch, var(--vds-color-accent-9) 28%, transparent);
    --vds-color-accent-a6:  color-mix(in oklch, var(--vds-color-accent-9) 36%, transparent);
    --vds-color-accent-a7:  color-mix(in oklch, var(--vds-color-accent-9) 45%, transparent);
    --vds-color-accent-a8:  color-mix(in oklch, var(--vds-color-accent-9) 56%, transparent);
    --vds-color-accent-a9:  color-mix(in oklch, var(--vds-color-accent-9) 80%, transparent);
    --vds-color-accent-a10: color-mix(in oklch, var(--vds-color-accent-9) 86%, transparent);
    --vds-color-accent-a11: color-mix(in oklch, var(--vds-color-accent-9) 92%, transparent);
    --vds-color-accent-a12: color-mix(in oklch, var(--vds-color-accent-9) 95%, transparent);
  }
}

```

## packages/tokens/src/colors/semantic/index.css

```css
/*
 * Semantic color barrel.
 *
 *   1. background.css   bg, surface, scrim, shadow-tint, highlight-tint, color-scheme
 *   2. text.css         text, muted/subtle/disabled, link, placeholder, inverse, selection, on-solid
 *   3. icon.css         icon-*
 *   4. border.css       border, muted/strong/subtle/input, focus, divider, per-intent
 *   5. interactive.css  ring, skeleton, hover, active, pressed, selection-bg
 *   6. status.css       on-{intent}, {intent}-solid/bg/text + hover/active variants
 *   7. data-viz.css     chart-*-muted, chart-*-strong (brand-safe via color-mix)
 */
@import "./background.css";
@import "./text.css";
@import "./icon.css";
@import "./border.css";
@import "./interactive.css";
@import "./status.css";
@import "./data-viz.css";

```

## packages/tokens/src/colors/aliases.css

```css
/* Compatibility alias layer */

@layer tokens {
  :root,
  [data-theme] {
    /* ─── Bare intent names ───
     * `var(--vds-color-primary)` is what anyone writes on first guess, so
     * it should resolve rather than fall through to a hex fallback. Each
     * points at the intent's solid (emphasis) step, which is what a bare
     * intent name means everywhere else in this system. */
    --vds-color-primary:   var(--vds-color-primary-solid);
    --vds-color-secondary: var(--vds-color-neutral-solid);
    --vds-color-success:   var(--vds-color-success-solid);
    --vds-color-warning:   var(--vds-color-warning-solid);
    --vds-color-danger:    var(--vds-color-danger-solid);
    --vds-color-info:      var(--vds-color-info-solid);
    --vds-color-accent:    var(--vds-color-accent-solid);

    /* ─── Neutral as an intent ───
     * The neutral scale has no `*-solid` / `*-bg` semantic pair the way the
     * six intents do, because "neutral" is spelled `surface` / `border` /
     * `text` everywhere else. Spinner and friends still want the intent
     * shape, so provide it. Steps match the intent contract: 9 = solid,
     * 3 = muted component background. */
    --vds-color-neutral-solid:       var(--vds-color-neutral-10);
    --vds-color-neutral-solid-hover: var(--vds-color-neutral-11);
    /* Translucent, so a neutral tint shows on any layer: a solid step 3 is the
       light tonal canvas and the dark tonal surface. */
    --vds-color-neutral-bg:          var(--vds-color-neutral-a4);
    --vds-color-neutral-text:        var(--vds-color-neutral-11);

    /* ─── `*-emphasis` family (GitHub Primer naming) ───
     * emphasis == solid. Kept because docs pages and several component
     * token files reach for it. */
    --vds-color-primary-emphasis: var(--vds-color-primary-solid);
    --vds-color-success-emphasis: var(--vds-color-success-solid);
    --vds-color-warning-emphasis: var(--vds-color-warning-solid);
    --vds-color-danger-emphasis:  var(--vds-color-danger-solid);
    --vds-color-info-emphasis:    var(--vds-color-info-solid);
    --vds-color-accent-emphasis:  var(--vds-color-accent-solid);

    /* Text/icon drawn ON an `*-emphasis` fill. */
    --vds-color-primary-on-emphasis: var(--vds-color-on-primary);
    --vds-color-success-on-emphasis: var(--vds-color-on-success);
    --vds-color-warning-on-emphasis: var(--vds-color-on-warning);
    --vds-color-danger-on-emphasis:  var(--vds-color-on-danger);
    --vds-color-info-on-emphasis:    var(--vds-color-on-info);
    --vds-color-accent-on-emphasis:  var(--vds-color-on-accent);

    /* Neutral emphasis pair — the inverse bar/section treatment used by
     * Header and Section (`data-variant="emphasis"`). */
    --vds-color-bg-emphasis: var(--vds-color-bg-inverse);
    --vds-color-on-emphasis: var(--vds-color-text-inverse);

    /* ─── `*-muted` / `*-subtle` family ───
     * muted == the component-level tinted background (step 3), NOT the
     * app-level tint (step 2, which is `*-bg-subtle`). `*-subtle` is the
     * same surface under the name Nav and friends use for an active item. */
    --vds-color-primary-muted: var(--vds-color-primary-bg);
    --vds-color-success-muted: var(--vds-color-success-bg);
    --vds-color-warning-muted: var(--vds-color-warning-bg);
    --vds-color-danger-muted:  var(--vds-color-danger-bg);
    --vds-color-info-muted:    var(--vds-color-info-bg);
    --vds-color-accent-muted:  var(--vds-color-accent-bg);

    --vds-color-primary-subtle: var(--vds-color-primary-bg);
    --vds-color-success-subtle: var(--vds-color-success-bg);
    --vds-color-warning-subtle: var(--vds-color-warning-bg);
    --vds-color-danger-subtle:  var(--vds-color-danger-bg);
    --vds-color-info-subtle:    var(--vds-color-info-bg);
    --vds-color-accent-subtle:  var(--vds-color-accent-bg);

    /* Readable text sitting on a `*-muted` fill. */
    --vds-color-primary-muted-text: var(--vds-color-primary-text-muted);
    --vds-color-success-muted-text: var(--vds-color-success-text-muted);
    --vds-color-warning-muted-text: var(--vds-color-warning-text-muted);
    --vds-color-danger-muted-text:  var(--vds-color-danger-text-muted);
    --vds-color-info-muted-text:    var(--vds-color-info-text-muted);
    --vds-color-accent-muted-text:  var(--vds-color-accent-text-muted);

    /* ─── Reordered names ───
     * Same token, adjective-first instead of domain-first. */
    --vds-color-primary-border:   var(--vds-color-border-primary);
    --vds-color-primary-contrast: var(--vds-color-on-primary);
    --vds-color-border-default:   var(--vds-color-border);

    /* ─── Scrim/overlay aliases ───
     * `overlay*` predates the `scrim*` rename. Always black alpha — a
     * white-tinted scrim reads as a highlight, not a dim. */
    --vds-color-overlay:        var(--vds-color-scrim);
    --vds-color-overlay-light:  var(--vds-color-scrim-light);
    --vds-color-overlay-strong: var(--vds-color-scrim-strong);

    /* ─── Numeric ramp bridge ───
     * Tailwind-style 50–950 names mapped onto the 12-step scale. Only the
     * primary ramp is bridged, and only at the stops something references
     * — a full invented ramp would collide (Tailwind has more dark stops
     * than a 12-step scale does) and invite more of these. Use the 1–12
     * primitives, or better a semantic token, in new code. */
    --vds-color-primary-50:  var(--vds-color-primary-1);
    --vds-color-primary-100: var(--vds-color-primary-2);
    --vds-color-primary-200: var(--vds-color-primary-3);
    --vds-color-primary-500: var(--vds-color-primary-9);
    --vds-color-primary-700: var(--vds-color-primary-11);
  }
}

@layer tokens.base {
  /* Syntax-highlight hues (sky / emerald / violet) */

  :root,
  [data-theme] {
    --vds-color-sky-11:     oklch(0.450 0.130 240);
    --vds-color-emerald-11: oklch(0.440 0.130 165);
    --vds-color-violet-11:  oklch(0.455 0.175 295);
  }

  [data-theme="dark"],
  [data-theme="dark-oled"] {
    --vds-color-sky-11:     oklch(0.770 0.125 240);
    --vds-color-emerald-11: oklch(0.765 0.140 165);
    --vds-color-violet-11:  oklch(0.775 0.150 295);
  }
}

```

## packages/tokens/src/brands/virtari.css

```css
@layer tokens.brand {
  /*
   * ── Virtari (default brand) ──
   *
   * Default brand identity. The scales here EXACTLY match the primitives
   * defaults — this file exists so adding new brands is symmetric, and
   * so the default can be re-asserted when nesting brand scopes.
   *
   * Activated by: <html data-brand="virtari">  (or no data-brand attr)
   *
   * To create a new brand, copy _template.css and override the hue/chroma
   * for primary, accent, and optionally any intent scale. The semantic
   * layer maps automatically — no component changes required.
   */

  :root,
  [data-brand="virtari"] {
    /* No overrides — defaults from primitives/intents.css apply.
       Brand authors: list your overrides below following the
       _template.css example. */
  }
}

```

## packages/tokens/src/brands/_template.css

```css
@layer tokens.brand {
  /* Brand template */

  [data-brand="BRAND_ID"] {
    /* ── Primary (light) — replace 195 with your primary hue ── */
    /*
    --vds-color-primary-1:  oklch(0.985 0.005 195);
    --vds-color-primary-2:  oklch(0.970 0.010 195);
    --vds-color-primary-3:  oklch(0.940 0.020 195);
    --vds-color-primary-4:  oklch(0.905 0.040 195);
    --vds-color-primary-5:  oklch(0.870 0.070 195);
    --vds-color-primary-6:  oklch(0.825 0.110 195);
    --vds-color-primary-7:  oklch(0.770 0.150 195);
    --vds-color-primary-8:  oklch(0.700 0.190 195);
    --vds-color-primary-9:  oklch(0.550 0.200 195);
    --vds-color-primary-10: oklch(0.500 0.205 195);
    --vds-color-primary-11: oklch(0.450 0.190 195);
    --vds-color-primary-12: oklch(0.260 0.140 195);
    */
  }

  [data-brand="BRAND_ID"][data-theme="dark"],
  [data-theme="dark"] [data-brand="BRAND_ID"] {
    /* ── Primary (dark) ── */
    /*
    --vds-color-primary-1:  oklch(0.190 0.020 195);
    --vds-color-primary-2:  oklch(0.215 0.035 195);
    --vds-color-primary-3:  oklch(0.245 0.060 195);
    --vds-color-primary-4:  oklch(0.275 0.085 195);
    --vds-color-primary-5:  oklch(0.310 0.110 195);
    --vds-color-primary-6:  oklch(0.355 0.135 195);
    --vds-color-primary-7:  oklch(0.420 0.160 195);
    --vds-color-primary-8:  oklch(0.500 0.180 195);
    --vds-color-primary-9:  oklch(0.610 0.200 195);
    --vds-color-primary-10: oklch(0.665 0.195 195);
    --vds-color-primary-11: oklch(0.760 0.180 195);
    --vds-color-primary-12: oklch(0.910 0.080 195);
    */
  }
}

```