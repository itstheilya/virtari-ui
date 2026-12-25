# Surface styles

Set `data-surface-style` to `tonal`, `bordered`, `elevated`, `glass` or `liquid-glass` on the document root. The docs Settings panel persists this choice independently from color theme, direction and radius. Tonal is the default. Each mode owns its colors; the role table, the rules and the measured contrast are in [color system](./color-system.md).

## Installing a mode

Tonal is part of the tokens. Every other mode is an install of its own, so an application ships only the mode it uses:

| Mode | Source install | Package |
| --- | --- | --- |
| tonal | part of `virtari init` | `@virtari-packages/tokens` |
| bordered | `virtari add surface-bordered` | `@virtari-packages/surface-bordered` |
| elevated | `virtari add surface-elevated` | `@virtari-packages/surface-elevated` |
| glass | `virtari add surface-glass` | `@virtari-packages/surface-glass` |
| liquid-glass | `virtari add surface-liquid-glass` | `@virtari-packages/surface-liquid-glass` |
| crystal-glass | `virtari add surface-crystal-glass` | `@virtari-packages/surface-crystal-glass` |

Liquid glass and Crystal glass are two modes. Liquid glass is live on every device and never becomes crystal by itself. Crystal glass is for a long page on a phone: what moves under the finger is live, the rest is drawn once. It is a way to draw liquid glass, so it brings the liquid glass package with it, the attribute stays `data-surface-style="liquid-glass"`, and `useCrystalGlass()` takes the place of `useLiquidGlass()`. A liquid glass install has no crystal code in it.

### Selected on glass

Glass shows the page behind it, so a selection that is only a shade darker disappears. Both glass modes follow five rules, and components bring them:

1. **On a track of glass** (SegmentedControl, segmented Tabs, SegmentedRadio, BottomNav) the selection is a raised, nearly opaque part that is lighter than the track: white in light, gray in dark. It is a fill with a small shadow and never a second glass. The other labels are quieter (78% ink).
2. **A part that stands alone** (Toggle, PillRadio, PillCheckbox, the current Nav link and page) is filled with the accent and has the accent's own text color.
3. **A large part** (CheckboxCard, RadioCard) has an accent edge, an accent wash and its check or dot. **A row in a menu** has the check and an accent label.
4. **Never one faint sign.** Either the fill differs from its neighbor by 3:1, or at least two signs differ: fill, label color, line, mark.
5. **A label is readable in every frame.** While the lens moves, a label has the ink that reads best on what is under it at that moment: the page's ink on clear glass, the accent's own text color only once the fill is back. It follows a change of theme at once, and the light a lens lands with is weak enough to read through. `scripts/check-glass-labels.mjs` measures press, drag, release and tap.

The fill reaches 3.2:1 in dark. In light a white pill on a track that is still glass reaches about 1.25:1, so the shadow and the label carry the rest. `scripts/check-glass-selected.mjs` measures all of this in a browser, in both modes and themes and over a plain and a colorful page. Values to override: `--vds-glass-selected`, `--vds-glass-selected-shadow` and `--vds-glass-selected-ink`.

A control with no material of its own (underline Tabs, Pagination, Calendar) takes its contrast from what it lies on: put it on a surface when the page is a picture.

Sources: Apple's [Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Color](https://developer.apple.com/design/human-interface-guidelines/color), [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars), [Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) and [Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/); WCAG [1.4.11](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html).

React Native has the same split: tonal is in `native-tokens`, and each other mode is a `native-surface-<mode>` package and a `surface-<mode>` item that exports one mode object for `VirtariProvider`; see `native/README.md`.

`virtari init --surface <mode>` does it in one step. An application whose people can switch modes installs each one it offers, separated by commas. The CLI adds the stylesheet to `styles/index.css`, after the tokens. A mode that is not installed leaves the roles tonal, and `virtari check` reports it.

`tokens/src/surface-styles.css` owns the role names and their tonal values. A mode package publishes its own value for a role as `--_vds-<mode>-<role>`, which is invalid while the mode is off, so the role falls through to the next mode and at last to tonal. Components never select on a mode and never import one. Code that only one mode needs lives in that mode's package.

## How the modes behave

All default editable shells use the same field background, border, indicator and resting shadow roles. Border width remains 1px in every style, including transparent borders, to avoid changes in height or text placement. A field is quiet at rest: a soft `neutral-a6` border in bordered, and the fill alone in the other modes (`--vds-field-indicator` is transparent by default and can be set to `neutral-a9` for a 3:1 bottom line). A focused field turns its 1px edge to ink (`--vds-field-focus-border`) in every mode, with no ring and no glow. Invalid and selection cues remain visible. Explicit component variants such as outline and ghost are deliberate overrides.

Bordered mode uses `neutral-a4` hairlines on containers and `neutral-a6` on controls (`neutral-a8` on hover). Both are quiet by design and are not a claim of WCAG boundary contrast; focus, the invalid state and increased contrast supply the 3:1 edge. An explicit field outline retains its border in every mode. Increased contrast preferences restore stronger boundaries; forced colors uses system colors. Glass and liquid glass resolve to the tonal values with a container border when transparency is reduced, contrast is increased, colors are forced, or backdrop blur is unsupported.

Use `data-field-tone="strong"` on a field or group for a transparent fill that retains its surrounding color. It deepens a light container and lifts a dark one. Nested `data-field-tone="default"` restores the current appearance's resting field fill. The attribute works across Input, NumberInput, PhoneInput, Select, Combobox, DateField, Textarea, TagInput and OTP. Theme, appearance and tone boundaries can nest in either order; light, dark and OLED colors resolve locally. Custom host colors still need their own contrast assessment.

Cards and persistent panels use `--vds-surface-bg`, `--vds-surface-border` and `--vds-surface-shadow`. Menus and temporary panels use `--vds-overlay-bg` and `--vds-overlay-shadow`; navigation uses `--vds-navigation-bg`. A tonal layer must remain distinguishable from the layer behind it. Content separators and semantic indicators are not decorative container borders and retain their colors.

Scoped styles also work on a container. Portalled content is outside that container's CSS inheritance, so apply the same attribute to the portalled content, or put the mode on the document root. The comparison example in Introduction demonstrates this.

Nested default Cards use progressively distinct surface tones. Their corner budget follows the actual parent radius and inset, with a mode-specific minimum and explicit overrides respected; see [nested surfaces](./nested-surfaces.md).

ScrollArea defaults to `type="smart"`. Only overflowing axes have a track; scroll activity, pointer hover or keyboard focus reveals it. After 900ms idle outside hover/focus it fades away. Tracks overlay the viewport, avoiding layout shifts. Use `viewportRef` for scroll restoration and `viewportProps` for native viewport attributes/events. Existing auto/always/scroll/hover modes remain available. High contrast mode keeps tracks visible.

Native overflow areas (textareas, code, editors and menu lists) also hide their themed thumb while idle on desktop and reveal it on hover or keyboard focus. Touch retains the platform scrollbar behavior. High contrast mode preserves visibility. Use ScrollArea when scroll-activity timing and an inset overlay track are needed.

Stack uses native flex gap so component margin resets and hidden form controls cannot erase the spacing between fields.

Validation: field surface comparison, nested-card geometry and smart-scroll browser fixtures are under `apps/docs/tests`; they complement the native form compatibility audit. Appearance is validated in Chromium; native Safari password-manager behavior still requires the consuming application and a real saved credential.
