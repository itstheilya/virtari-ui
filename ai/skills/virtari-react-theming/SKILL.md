---
name: virtari-react-theming
description: Use when setting or changing the look of a Virtari application as a whole, such as brand color, light, dark and dark OLED themes, the surface modes (tonal, bordered, elevated, glass, liquid glass, Crystal glass), corner radius personality or a themed region inside a page.
---

# Theme a Virtari application

Theming is done with attributes on the root element and by overriding existing tokens in one stylesheet. It is never done by writing colors, radii or shadows into components. Components read roles, so a theme that changes the roles changes every component at once.

## The attributes

| Attribute | Values | Decides |
| --- | --- | --- |
| `data-theme` | `light`, `dark`, `dark-oled` | every color role. Not tied to the operating system; set it from script to follow it. |
| `data-surface-style` | `tonal`, `bordered`, `elevated`, `glass`, `liquid-glass` | how surfaces separate from what is behind them |
| `data-radius` | `soft`, `sharp`, `round`, `pill` | the corner personality of controls, cards and overlays |
| `data-brand` | your brand ID | the primary and accent color scales |
| `data-field-tone` | `default`, `strong` | how strongly fields are filled, on a field or a group |
| `dir` | `ltr`, `rtl` | layout direction |

Set them on `<html>`. Any of them can also be set on one large region (a preview pane, a marketing band); the roles re-resolve inside it. Do not set a theme attribute on a single card or control.

In `round` and `pill` every one-line control is a full capsule (button, field, tab, segmented control, menu row), and text areas, cards and dialogs keep a finite corner. Nested corners are worked out from the container: inner radius = outer radius minus the gap (border plus padding), never below zero. Do not override one level of a component's corners without the other.

## The surface modes

Pick one mode for the application. It answers one question: how does a surface separate from what is behind it?

Crystal glass is the one mode without a `data-surface-style` value of its own: it is `liquid-glass` drawn by `useCrystalGlass()` in place of `useLiquidGlass()`. Liquid glass never becomes Crystal glass by itself.

| Mode | Separates by | Use for | Never |
| --- | --- | --- | --- |
| `tonal` | lightness | the default: dense product screens that must read the same in light and dark | a border or a shadow on a resting surface |
| `bordered` | line | data-heavy screens: tables, settings, admin tools | the same border weight on a container and a control, a resting shadow, or a border directly inside a bordered parent |
| `elevated` | shadow | card-based and marketing layouts | more than three heights (resting, raised or hover, overlay), or a shadow as the only cue in dark |
| `glass` | blur over the application's own backdrop | media-rich or branded screens where surfaces sit over imagery or color | more than two glass layers, a glass field inside a glass card, or secondary text on thin glass |
| `liquid-glass` | translucent glass on every surface, control, bar and overlay, each with its own fill, tone filter and rim | applications that want the whole interface in glass over a colorful or moving backdrop; prefer tonal or glass for reading-heavy pages | your own backdrop-filter; a fill with lowered opacity; a blurred surface inside another; more than one tinted element per view |
| `crystal-glass` | the glass of liquid glass, live where the finger is and drawn once everywhere else | long pages on phones, and older or weaker devices, in an application that wants the look of liquid glass | as a silent replacement for liquid glass; together with useLiquidGlass(); your own backdrop-filter; a fill with lowered opacity |

On glass a selected part shows it by more than a faint shade: a nearly opaque fill lighter than its track with a small shadow, or the accent fill, and a label that differs from the others. The components do this. A selection you build yourself uses `--vds-glass-selected` with `--vds-glass-selected-shadow` on a track, or `--vds-color-primary-solid` with `--vds-color-on-primary` when it stands alone, and never a second glass.

In every mode: an overlay always carries a shadow; a field always has a 3:1 cue that the field component draws; application code never writes `backdrop-filter`, a mode's fills, borders or shadows, or `color-mix()` for a surface. The glass modes fall back to solid tonal values under reduced transparency, increased contrast and forced colors, so the design must work without blur. With the MCP server, `get_record` on the `modes` collection returns the full rules for one mode.

## Brand color

1. Copy the brand template (`brands/_template.css` in the tokens source) into an application stylesheet and replace `BRAND_ID`.
2. Fill the twelve steps of the primary scale for light and again for dark, in OKLCH. Step 9 is the solid fill, 10 its hover, 11 readable text, 12 high-contrast text, 1 to 5 backgrounds, 6 to 8 borders. The `virtari-color-engine` package generates a complete scale and its dark counterpart from one color; prefer it to hand-picked steps.
3. Set `data-brand="<id>"` on the root.
4. Check contrast: the on-solid ink against step 9, and step 11 text against steps 1 to 3, in light and dark.

Override only the numbered scale steps of a brand. Semantic roles such as text, border and surface roles follow by themselves. Application components still never consume a numbered step; they use the roles.

## A themed region

```html
<section data-theme="dark" data-surface-style="bordered">…</section>
```

Everything inside resolves against the nearest attribute. Put the region's own background role on it, or its content will sit on the page's surface in the wrong theme.

## What not to do

- Do not declare new `--vds-*` tokens in application CSS. Override existing ones, or use your own prefix built from Virtari tokens.
- Do not fix one screen's contrast by changing a role globally. Find the pair that is wrong; the color tables in `virtari-foundation-design-rules` list the valid background and ink pairs.
- Do not ship a mode you have not looked at. After changing any attribute, look at a form, a table, a menu and a dialog in light and dark.
