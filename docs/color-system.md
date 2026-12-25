# Virtari color system: one gray, five surface modes and crystal glass

Contrast numbers are WCAG 2.x ratios computed from the token values and confirmed by resolving every role in Chromium for each theme and mode. The tokens live in `packages/tokens/src/colors/primitives/neutral.css`, `colors/semantic/background.css`, `surface-styles.css` and `shadows.css`, and in one `packages/surface-*` package per mode other than tonal.

## 1. Verdict on the current logic

Keep the logic. The 12-step role scale is the right model and stays:

| Steps | Role |
| --- | --- |
| 1-2 | canvas and resting surfaces |
| 3-5 | component fills: rest, hover, active |
| 6-8 | borders: decorative, default, strong |
| 9-10 | solid fills and non-text marks that need 3:1 |
| 11-12 | text: secondary, primary |

Three things change:

1. **One gray.** Today there are three gray families on screen: the neutral scale (hue 270), surfaces that are each mixed with a different amount of primary (4 to 18%), and Tailwind-gray hex fallbacks in components. They become one scale with one hue.
2. **Modes own their colors.** Today a surface mode only switches a border or a shadow on; all modes share the same fills. That is why bordered fields are faint and elevated looks weak in dark. Each mode now has its own role table (section 3).
3. **Every mode has a rule for text, and a 3:1 cue for a control once it is focused, invalid or shown with increased contrast.** (WCAG 1.4.3, 1.4.11; see "Borders are quiet on purpose".)

## 1a. The brand colors: Ultraviolet and lime

| Role | Light step 9 | Dark step 9 | Ink on the solid |
| --- | --- | --- | --- |
| Primary, hue 292 | `oklch(0.520 0.270 292)` #7722F2 | `oklch(0.580 0.250 292)` #8548FE | white, 6.4:1 light and 4.8:1 dark |
| Accent, hue 130 | `oklch(0.860 0.210 130)` #A2EB3C | the same | dark `oklch(0.16 0.03 130)`, about 14:1 |

The accent solid is a bright lime, so it takes dark ink in every theme, and accent icons, accent text and strong accent borders use step 11 (olive in light, lime in dark) instead of step 9, which is too light to see on a light canvas. Warning, danger, success, info and the chart palette are unchanged.

## 2. The gray: "Virtari Slate"

The hex values listed in this section were measured at hue 265 and chroma 1. Lightness is unchanged at hue 292, so every contrast figure holds to within a few hundredths; the hex values themselves now carry a slight violet tint.


One hue, 292, the same hue as the Ultraviolet primary, so grays and brand color sit in one family. Chroma is low at the ends and peaks in the middle steps, so backgrounds look clean and borders and secondary text carry a little of the brand. The hue is a variable, so a brand can move every gray at once.

```css
:root {
  --vds-neutral-hue: 292;     /* brands set this to their primary hue */
  --vds-neutral-chroma: 1.2;  /* 0 = pure gray, 1 = base curve, 1.2 = default, max 1.5 */
}
/* each step: oklch(L calc(C * var(--vds-neutral-chroma)) var(--vds-neutral-hue)) */
```

| Step | Light L / C | Light hex | Dark L / C | Dark hex | OLED L / C | OLED hex |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.990 / 0.002 | #FBFCFD | 0.178 / 0.008 | #0F1115 | 0 / 0 | #000000 |
| 2 | 0.975 / 0.004 | #F5F7FA | 0.210 / 0.009 | #16181D | 0.150 / 0.008 | #090B0F |
| 3 | 0.950 / 0.006 | #ECEEF3 | 0.245 / 0.010 | #1E2025 | 0.200 / 0.010 | #14161B |
| 4 | 0.925 / 0.008 | #E3E6EC | 0.275 / 0.011 | #25282D | 0.245 / 0.011 | #1E2026 |
| 5 | 0.895 / 0.010 | #D9DCE3 | 0.305 / 0.012 | #2C2F35 | 0.285 / 0.012 | #272A30 |
| 6 | 0.860 / 0.012 | #CDD1D9 | 0.345 / 0.013 | #363940 | 0.330 / 0.013 | #32353C |
| 7 | 0.810 / 0.014 | #BCC1CA | 0.395 / 0.014 | #43464E | 0.385 / 0.014 | #40444B |
| 8 | 0.735 / 0.017 | #A4A9B4 | 0.460 / 0.015 | #545861 | 0.455 / 0.015 | #53575F |
| 9 | 0.580 / 0.020 | #747A87 | 0.530 / 0.016 | #676C75 | 0.525 / 0.016 | #666A74 |
| 10 | 0.530 / 0.020 | #666C78 | 0.585 / 0.016 | #777C86 | 0.585 / 0.016 | #777C86 |
| 11 | 0.440 / 0.018 | #4E535D | 0.780 / 0.012 | #B4B7BF | 0.780 / 0.012 | #B4B7BF |
| 12 | 0.200 / 0.015 | #13161D | 0.940 / 0.006 | #E9EBEF | 0.950 / 0.006 | #ECEEF3 |

Measured (light / dark / OLED):

- Text 12 on steps 1 to 5: 13.2 to 17.6 / 11.2 to 15.8 / 12.4 to 18.2.
- Text 11 on steps 1 to 5: 5.68 to 7.55 / 6.69 to 9.43 / 7.17 to 10.49.
- Step 10 as a non-text mark on steps 1 to 4: 4.23 to 5.13 / 3.53 to 4.50 / 3.87 to 5.00.
- `neutral-a9` on steps 1 to 4 measures 3.20 to 3.30 / 4.18 to 4.48 / 4.33 to 4.47. It is the value for a mark that must reach 3:1; resting field edges no longer use it.
- White on step 10: 5.28 / 4.20 / 4.20. Neutral solid in light is step 10, not 9 (4.29).

Rules for gray:

- Every gray comes from `--vds-color-neutral-*` or `--vds-color-neutral-a*`. No hex grays, no gray `var()` fallbacks, no `color-mix` with primary to make a surface.
- Semantic surfaces map straight to steps: `bg` = 1, `surface-container-low` = 2, `surface-container` = 3, `surface-container-high` = 4, `surface-field` = `neutral-a3`, and `surface-hover` and `surface-active` = `neutral-a3` and `neutral-a4`: translucent, so they stay visible on any parent, including navigation and glass.
- `text` = 12, `text-muted` = 11 (subtle and placeholder alias to it), `text-disabled` = 9.
- Light `neutral-a1` to `a8` use a slate ink (`oklch(0.2 0.08 hue)`), so a translucent fill lands on the solid steps: a3 over step 1 is #ECEEF2 against step 3 at #ECEEF3. `a9` to `a12` stay black to keep their contrast.
- Shadows use the gray hue too: `oklch(0.2 0.03 var(--vds-neutral-hue) / alpha)` in light, black in dark.

## 3. The five surface modes

Attribute: `data-surface-style`. Values: `tonal` (default; "normal"), `bordered`, `elevated` ("shadow"), `glass`, `liquid-glass`.

Each mode answers one question differently: how does a surface separate from what is behind it?

### Role table (neutral step; light / dark)

| Role | tonal | bordered | elevated | glass | liquid-glass | crystal glass |
| --- | --- | --- | --- | --- | --- | --- |
| Canvas | 3 / 1 | 1 / 1 | 2 / 1 | 2 / 1, may carry ambient color | same as glass | same as glass |
| Surface (card, panel) | 1 / 3 | 1 / 1 | 1 / 3 | 1 at 72% / 2 at 72%, blurred | 1 at 72% / 2 at 72%, blurred | cover: `rgb(250 249 253 / 0.57)` / `rgb(20 19 24 / 0.72)`, drawn once, not blurred |
| Navigation (sidebar, header) | 1 / 3 | 1 / 1 | 1 / 3 | 1 at 72% / 2 at 72% | liquid: 1 at 66% / 2 at 66% | same cover, blurred 14px |
| Overlay (menu, popover, dialog) | 1 / 4 | 1 / 2 | 1 / 4 | thick: 1 at 82% / 2 at 82% | liquid: 1 at 66% / 2 at 66% | pane cover: white at 68% / `rgb(14 13 18 / 0.76)`, blurred 14px |
| Field fill | neutral-a3 | 1 / 1 | neutral-a3 / 2 | neutral-a3 | 1 at 72% / 2 at 72%, not blurred | as liquid-glass |
| Surface border | none | neutral-a4 | none (dark: white-a2 top highlight) | rim: white-a8 / white-a2 inner top edge, neutral-a3 outline | specular rim: white-a9 to white-a2 gradient / white-a4 to white-a1 | drawn rim: white line, inner depth `rgb(38 28 84 / 0.13)` / black at 30% |
| Surface shadow | none | none | shadow-sm (dark: 3x alpha) | soft shadow-md | soft shadow-lg | soft two-layer cast |
| Overlay shadow | shadow-lg | shadow-md + step 6 border | shadow-lg | shadow-lg | shadow-xl | pane cast, as shadow-xl |
| Field edge at rest | none (fill only) | full border neutral-a6 | none + shadow-xs | none | per the liquid row above | as liquid-glass |
| Field hover | fill | border neutral-a8 | fill | fill | as above | as liquid-glass |

Overlays carry a shadow in every solid mode. A transient layer floats over unknown content, and the shadow is what says so; that is about stacking, not style.

### Rules and reasoning per mode

**tonal** — separation by lightness.
- Adjacent levels differ by exactly one neutral step. Never skip, never reuse the parent's step.
- No borders and no shadows on resting surfaces, so tone has to do all the separating. See "Layer separation" below for the number every boundary must reach.
- Light: the canvas is step 3, and surfaces, header and sidebar are step 1 on it (the grouped layout of iOS and most dashboards). Fills inside a surface are translucent (`neutral-a3`, `neutral-a4`), so a field, a track or a hover lands near step 3 on a card and one step deeper on the bare canvas. Do not paint a solid step 3 on the canvas; it disappears.
- A divider inside a surface is `neutral-a4`.
- Dark: higher is lighter. Canvas is step 1, surfaces and navigation step 3, overlays step 4 with a shadow. OLED: canvas pure black, same ladder.
- Fields are filled (`neutral-a3`, which lands on step 3 over the canvas) and carry no line at rest. Focus draws the edge.
- Reasoning: tone alone is calm and dense, and it works the same in light and dark because it never depends on a shadow being visible.

**bordered** — separation by line.
- Canvas and every surface share one fill (step 1). Lines do all the work.
- Container borders are `neutral-a4` hairlines (about 1.2:1). Field borders are `neutral-a6` (about 1.4:1) and `neutral-a8` on hover, so a control still reads one weight above a card.
- No resting shadows. Overlays keep a border plus shadow-md.
- Never border a bordered parent's only child (no double lines); use padding or a divider.
- Reasoning: lines give the sharpest structure for data-heavy screens, and the two border weights tell people what is a container and what can be typed in or pressed.

**elevated** — separation by shadow.
- Light: the canvas is one step darker (step 2) than the surfaces (step 1), otherwise a shadow has nothing to read against.
- Light fields are `neutral-a3` (step 3 on a card) with shadow-xs; a field that shares the card's step 1 fill is invisible once it has no border. Dark fields are step 2, one step below the step 3 surface.
- Three levels only: resting shadow-sm, raised or hover shadow-md, overlay shadow-lg. Each shadow is two layers (a tight key shadow and a wide ambient one).
- Shadow color is the gray hue, not pure black, in light.
- Dark: shadows barely show, so elevation is shown by a lighter surface (canvas 1, surface 3, overlay 4) plus a 1px white 6% top highlight, and shadow alpha is tripled. OLED: add a white-a2 outline because shadows vanish on black.
- Reasoning: shadow reads as physical height, so it suits card-based and marketing layouts; in dark it must fall back to lightness because black on black carries no information.

**glass** — separation by blur over the app's own backdrop.
- A glass surface is a translucent gray from the same scale: step 1 at 72% (light), step 2 at 72% (dark), with `backdrop-filter: blur(20px) saturate(160%)`, a bright inner top edge and a soft shadow.
- Glass needs something behind it. Canvas is step 2 and may carry an ambient brand wash; on a flat canvas glass is pointless, so the mode falls back to tonal values where nothing is behind.
- Text: primary text (12) is allowed on any glass. Measured worst case at 72% is 5.9:1 (dark, over white) to 8.8:1 (light, over black). Secondary text (11) is allowed only on thick glass (82% or more) or over the app's own canvas; at 72% over an inverse or media backdrop it drops to 3.5 to 4.1:1.
- Overlays and anything text-heavy use thick glass (82%): worst case for secondary text is 4.7:1 or better.
- Solid fills (primary buttons, badges) stay opaque. Status tints on glass use the intent alpha (`{intent}-a3`), not the opaque tint.
- Fields: neutral-a3 fill with the bottom line. Never a glass field inside a glass card with a second blur.
- At most two glass layers stacked (surface, then overlay).
- Fallback to tonal values plus a step 6 border under `prefers-reduced-transparency: reduce`, `prefers-contrast: more`, `forced-colors: active`, and where `backdrop-filter` is unsupported.
- Reasoning: frosted glass keeps a sense of place, but text sits over colors you do not control, so opacity has a floor that is calculated, not chosen by eye.

**liquid-glass** — everything is glass, and the bars and overlays are the clearest.
- The clear 66% fill is for the functional layer: header and navigation bars, bottom nav, toolbars, floating buttons, menus, popovers, sheets and toasts. Cards and tables use the 72% surface fill, because they carry more text. Pick `glass` or `tonal` for reading-heavy pages; Apple keeps Liquid Glass out of the content layer.
- Controls are glass through inherited tokens: `--vds-control-fill` (55%), `--vds-control-solid-fill` (86%), `--vds-control-backdrop` and `--vds-control-rim`. They are 100% or none in every other mode, so a component mixes them into its own fill and never asks which mode is on.
- A blurred surface sets `--vds-control-backdrop: none` for its content. Blur inside blur costs a lot and shows nothing. Fields are never blurred.
- Regular variant: step 1 at 66% (light), step 2 at 66% (dark), `blur(20px) saturate(180%)` and a tone filter that pulls the backdrop towards the theme, specular rim, large soft shadow. 66% is the floor at which primary text keeps 4.5:1 over any backdrop (light needs 51%, dark needs 65%).
- Muted text (11) is allowed because of the tone filter: measured in Chromium over black, white and primary, it keeps 5.8:1 or better in light and 8.0:1 or better in dark. Without the filter only primary text (12) passes.
- Clear variant (25%) only over photos or video, for icon-only controls, with a 45% black dimming layer under it: white icons then reach 3.3:1 on a white image. Apple's 35% gives 2.4:1, which fails 3:1. No text labels on clear glass.
- Tinted elements stay at 86% over the tone filter, with the specular rim. Without the filter, primary at 80% over a white backdrop drops white text to about 3.5:1.
- One tinted liquid element per view.
- Same fallbacks as glass; the fallback is the tonal navigation and overlay values with a step 6 border.
- Reasoning: a complete material that a product can choose as its look. Every translucent control competes with the content under it, so the fills have a floor and the tone filter calms what is behind.

**crystal glass** — liquid glass that is drawn once instead of every frame.
- It is not a sixth `data-surface-style`. The page stays on `liquid-glass` and loads `@virtari-packages/surface-crystal-glass` (`useCrystalGlass()`), or `@virtari-packages/native-surface-crystal-glass` on React Native; an app that offers both adds `data-vds-liquid-mode="crystal"`. Canvas, fields and borders are those of liquid glass.
- What differs is the fill. A part that scrolls with the page (card, control) gets a fixed cover and a drawn rim, with no backdrop blur, because a blur on a moving part is worked out again on every frame. Only what the page passes under is blurred: navigation bars and overlays, at 14px.
- Covers: light `rgb(250 249 253 / 0.57)`, dark `rgb(20 19 24 / 0.72)`; panes (menus, dialogs) white at 68% and `rgb(14 13 18 / 0.76)`. A soft button uses the glass tint at 72%. OLED has no values of its own and uses the dark ones. Light or dark follows `data-vds-glass-tone` on the part, not only the theme, so glass over a dark picture can be dark on a light page.
- Primary text (12) is allowed on every cover: worst case 5.6:1 on the light cover over black and 6.2:1 on the dark cover over white; 8.1:1 and 7.7:1 on panes.
- Muted text holds too, through the role and not through step 11. Every glass part carries `data-vds-glass-tone`, which rebinds `--vds-color-text-muted`, `-subtle`, `-placeholder` and the muted icon roles to step 12 at 88%. With that ink the worst cases are 4.7:1 on the light cover over black, 5.2:1 on the dark cover over white, and 6.6:1 and 6.4:1 on panes. Raw `neutral-11` on the same covers drops to 2.4:1 and 3.7:1, so on glass always use the muted role and never step 11 directly.
- Fallback: under reduced transparency, increased contrast or forced colors the glass is off and the solid fallback of liquid glass applies.
- Reasoning: the look of liquid glass at a cost a phone can pay. The price is that a cover cannot adapt to what is behind it, which is why its opacity floor is fixed and muted text is drawn nearer the text color.

### Layer separation

Where tone is the only thing between two layers (no border, no visible shadow, no blur), they must differ by a contrast ratio of:

| Pair | Minimum | Why |
| --- | --- | --- |
| Canvas and a surface or navigation on it | 1.10:1 | Two gray steps apart. Light: step 3 under step 1 (1.13:1). Dark: step 1 under step 3 (1.16:1). OLED: black under step 3 (1.16:1). |
| A surface and a fill inside it (field, hover, track) | 1.05:1 | `neutral-a3` measures 1.13:1 on a light surface, 1.23:1 on a dark one and 1.12:1 at its weakest, on the OLED canvas. The floor is lower than for layers because the dark Elevated field is one solid step below its surface (1.09:1). |

Muted fills, disabled fills and skeletons (`--vds-color-bg-muted`, `--vds-color-bg-disabled`, `--vds-color-skeleton`) are solid step 4 for this reason: step 3 is the light Tonal canvas and the dark Tonal and Elevated surface, so a step 3 fill vanished there. They stay opaque because sticky bars and step markers must hide what passes behind them; the selected segment of a tab strip is step 1 in light and step 6 in dark, two steps from its track.

One gray step is not enough: steps 1 and 2 measure 1.04:1 in light and 1.06:1 in dark, which is what made Tonal read as one flat sheet. The ratio is used instead of a lightness difference because the same difference in OKLCH lightness is far more visible near black than near white.

The rule applies to Tonal in every theme and to Elevated in dark and OLED, where shadows cannot be seen. Bordered separates by its line, light Elevated by its shadow, and the glass modes by blur and rim, so their fills may sit closer.

`scripts/tests/layer-separation.test.mjs` measures these pairs, and text on every layer, from the token source. `packages/color-engine/test` measures the same distances for every ready-made gray, for grays of any hue and chroma, and for brand scales from any seed color, so the color generator and the gray shade maker cannot produce a palette that breaks them.

### Borders are quiet on purpose

Lines are hairlines, not outlines: `neutral-a4` on containers (about 1.2:1) and `neutral-a6` on fields (about 1.4:1), the same range Radix, shadcn/ui, Linear and Vercel Geist use. A resting field edge is therefore below 3:1. The 3:1 cue comes from focus (the edge turns to `neutral-11`), from the invalid state, and from `prefers-contrast: more`, which switches every border to the secondary text color. This is a deliberate trade of strict WCAG 1.4.11 at rest for a softer look; teams that need the strict reading set `prefers-contrast` styles as the default.

## 4. Rules that hold in every mode

- Text contrast 4.5:1, non-text 3:1 (focus ring, icons, selected indicators, invalid field edge).
- Focus on something that is pressed: 2px outline in `--vds-color-ring`, 2px away from the control, for the keyboard only.
- Focus on a field: its 1px edge turns to ink, in the gray of the page and not in the brand color. The brand color stays in the caret. There is no ring and no glow. Per mode: tonal and glass draw the edge that was not there at rest, bordered darkens the one it has, elevated also lifts the field a little (`--vds-field-focus-shadow`), and liquid glass uses the primary text color, because its resting edge is already at 3:1. With `prefers-contrast: more` the edge is 2px.
- Focus in a page of text (editors): no frame. The caret is the cue. Forced colors still outline it.
- Step 9 of an intent is never text or icon ink; use step 11. In light, warning ink is warning-11.
- Solid fills use `on-{intent}` at full opacity.
- Status and selection never by color alone.
- Every dark rule also lists `dark-oled`.
- A mode is set once per app or per large region. Do not mix modes between sibling cards.

## 5. Tokens

| Token | Use |
| --- | --- |
| `--vds-neutral-hue`, `--vds-neutral-chroma` | Retint every gray. A brand sets the hue to its primary hue. |
| `--vds-canvas-bg` | Page background. Use this in app shells instead of `--vds-color-bg`. |
| `--vds-surface-bg`, `--vds-surface-border`, `--vds-surface-shadow`, `--vds-surface-backdrop` | Cards and persistent panels. |
| `--vds-navigation-bg`, `--vds-navigation-border`, `--vds-navigation-shadow`, `--vds-navigation-backdrop` | Headers, sidebars, bottom navigation, toolbars. |
| `--vds-overlay-bg`, `--vds-overlay-border`, `--vds-overlay-shadow`, `--vds-overlay-backdrop` | Menus, popovers, dialogs, sheets, toasts. |
| `--vds-field-bg`, `--vds-field-border`, `--vds-field-border-hover`, `--vds-field-shadow` | Editable shells. |
| `--vds-field-focus-border`, `--vds-field-focus-border-error`, `--vds-field-focus-shadow` | The same shell while someone types in it. |
| `--vds-field-indicator`, `--vds-field-indicator-hover` | Optional bottom line: `box-shadow: inset 0 -1px 0 var(--vds-field-indicator)`. Transparent by default in every mode; set it to `neutral-a9` for a 3:1 line. |
| `--vds-color-glass`, `-glass-thick`, `-glass-liquid`, `-glass-clear`, `-glass-rim`, `-glass-dim` | Glass fills at the computed floors. No lower opacity is exposed. |
| `--vds-shadow-ink`, `--vds-shadow-strength` | Shadow color channels and the per-theme multiplier (1 in light, 3 in dark). |

Modes are inherited as numeric flags, so a nested `data-theme` re-resolves every role against its own palette, and a nested `data-surface-style` wins over its ancestor.

## 6. Sources

- Apple Human Interface Guidelines, Materials: https://developer.apple.com/design/human-interface-guidelines/materials
- Nielsen Norman Group, Glassmorphism: https://www.nngroup.com/articles/glassmorphism/
- WCAG 2.2: 1.4.3 Contrast (Minimum), 1.4.11 Non-text Contrast.
