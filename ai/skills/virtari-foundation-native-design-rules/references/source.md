## native/docs/design-rules.md

````md
# Virtari Native design rules

These are the rules for building React Native screens with Virtari Native, written so that a person or an AI coding agent can follow them without judgment calls. Each rule that a program can verify has an ID, and `virtari-native-check` fails when it is broken. The rule table in this file and the checker are kept identical by `native/scripts/tests/design-rules.test.mjs`, which also fails if this file names a theme value that does not exist.

The web has the same rules with `VDS` numbers. Where a rule is the same, the number is the same.

## The loop

1. **Discover.** Read `virtari.json` if there is one, look in its `target` for the component, then run `virtari list`. If the component exists, install it with `virtari add <item>` and use it.
2. **Compose.** If no component fits, build from the layout primitives and existing components, using the recipes and lookup tables below. Never estimate a value.
3. **Check.** Run `node src/virtari/ai/virtari-native-check.mjs`. Fix every finding. Do not report the work as done while it fails.
4. **Look.** Open the screen at 320 and 390 points wide, in light and dark, right-to-left, and with the largest text size. Nothing may overlap, clip or scroll sideways. If you cannot run the app, say so in your report and list what was not looked at; do not claim it was checked.

Work is done only when step 3 exits 0 and step 4 has been carried out or reported as not done.

## Setup facts

- One `VirtariProvider` wraps the app. It brings the theme, gestures, safe areas and the layer that overlays are drawn in. A screen the system presents by itself, such as a native modal route, needs its own `PortalHost`, or overlays opened there appear behind it.
- Read the theme with `const theme = useTheme()`. For styles that many instances share, use `createStyles((t) => ({ … }))`. There are no class names, CSS variables or utilities.
- In a project with `virtari.json`, import components from the local target, for example `src/virtari/components/button`. Never import `@virtari-packages/*` there.
- Import each icon by itself: `import IconCheck from "@tabler/icons-react-native/IconCheck"`.
- Virtari Native mirrors the web, but not every web prop exists. For a component's props, read its `.tsx` file or its skill. `onPress` replaces `onClick`, `accessibilityLabel` replaces `aria-label`.

## Recipes

| Need | Build it with |
| --- | --- |
| Screen | `SafeAreaView` from react-native-safe-area-context, then `ScrollView`, then `Main` with `Section padding="sm" gutter="sm"`. |
| Page header (title and actions) | `Cluster justify="between"` holding a `Heading level={1}` and the action `Button`s. |
| Columns that become one column on phones | `Row gap="md"` with `Col span={12} spanMd={6} spanLg={4}`. |
| Cards that wrap by available width | `Grid gap="md" minItemWidth={…}`. |
| Long or endless list | `FlatList`. `Grid` and `Stack` draw every child at once. |
| Form | `Fieldset` or `Form` with a `Field` around each control. They own label, helper text, error and spacing, and they name the control for screen readers. |
| Row of filters or buttons | `Cluster gap="sm"`. It wraps when it runs out of room. |
| Corner badge on a card | A `Badge` at the end of a `Cluster justify="between"` in the card header. Not an absolutely positioned ribbon. |
| Main action of a screen | One solid `Button fullWidth size="lg"` at the end of the content, or below the `ScrollView` inside the safe area. |
| Question that blocks | `AlertDialog`. Not `Alert.alert`. |
| Short message | A toast. An `Alert` in the page if it must stay. |
| Extra options, long choices | `Drawer` (bottom sheet) or `Select`. Not a native `Modal`. |
| Stat with trend | `Text tone="success"` or `tone="danger"` plus an icon. Color follows good or bad, not up or down, and the icon or sign carries the meaning without color. |
| List with no rows | `EmptyState`. |
| Own panel | `<Surface role="surface" radius={theme.radius.card}>` with `theme.spacing.surfacePaddingInline`. Not a `View` with a color. |

## Lookup tables

All numbers are points. They are shown so that you can choose; write the name, never the number.

### Spacing: pick by relationship, not by eye

| The two things are | Distance | Name |
| --- | --- | --- |
| Icon and its label, compact | 4 | `theme.spacing.gapIconCompact` |
| Title and its description, label and its helper text | 6 | `theme.spacing.labelGap` |
| Icon and its label, a row of chips, a button pair | 8 | `theme.spacing.clusterGap`, `theme.spacing.gapIcon` |
| Closely related siblings: list rows, a tight group | 12 | `theme.spacing.stackGap`, `theme.spacing.gapRelated` |
| Form fields, cards in a grid, the parts of one surface, the side gutter of a phone screen | 16 | `theme.spacing.slotGap`, `theme.spacing.gapGroup` |
| Your own surface's edge to its content; sections inside a page | 24 | `theme.spacing.surfacePaddingInline`, `theme.spacing.surfacePaddingBlock`, `theme.spacing.gapSection` |
| Page bands | 32 and up | `Section padding` |

`theme.space` is the plain scale for the rest: 0, `[0.5]` 2, `[1]` 4, `[1.5]` 6, `[2]` 8, `[2.5]` 10, `[3]` 12, `[3.5]` 14, `[4]` 16, `[5]` 20, `[6]` 24, `[8]` 32, `[10]` 40, `[12]` 48, `[16]` 64.

The `gap` prop means a different distance on each primitive. Use this table, not intuition:

| Prop value | `Stack`, `Grid` | `Cluster` | `Row` | `Section gap` |
| --- | --- | --- | --- | --- |
| `xs` | 4 | 4 | 8 | 8 |
| `sm` | 8 | 8 | 12 | 16 |
| `md` | 16 (default) | 12 (default) | 16 (default) | 24 |
| `lg` | 24 | 16 | 24 | 32 (default) |
| `xl` | 32 | 24 | 32 | 48 |
| `2xl` | | | 48 | 64 |

| Prop | Values |
| --- | --- |
| `Section gutter`, `Container gutter` | xs 12, sm 16, md 24 (default), lg 32, xl 48 |
| `Section padding` (top and bottom) | xs 16, sm 32, md 48, lg 64 (default), xl 96, 2xl 128, 3xl 160 |

Rules that follow from the tables:

- A gap inside a group is always smaller than the gap between groups. If two gaps on a screen are equal, one of them is wrong.
- Spacing between siblings comes from `gap` on the parent. Children do not carry outer margins.
- `Card`, `Dialog`, `Drawer` and `Popover` pad their own header, body and footer. Never add padding or a wrapper to match; never override it.
- For 12 between stacked things use `gap: theme.spacing.stackGap`; `Stack` has no such step.

### Size

| Need | Name or prop |
| --- | --- |
| Control height, default | `theme.size.md` (44). Every control renders `size="md"` when no size is given. |
| Control height, comfortable or main action | `theme.size.lg` (48) |
| Control height, dense | `theme.size.sm` (40). Still pressed through a 44 point area. |
| Full control ramp on touch | `2xs` 32, `xs` 36, `sm` 40, `md` 44, `lg` 48, `xl` 52, `2xl` 56, `3xl` 64. Not every component supports every size. |
| Smallest side of anything pressable | `theme.targetMin` (44) |
| Icon | `Icon size`: xs 12, sm 16, md 20 (default), lg 24, xl 32. Inside a control, leave it out: the control sets it. |
| Page content width on tablets | `Container width`, or `theme.layout.containerWidthSm` (640) and up |
| Popover, menu, dialog width | `theme.layout.surfaceWidthXs` (320) and up; the component sets it |

`density="compact"` on the provider switches to the web pointer ramp (`md` 36) and a 24 point target. It is for tablets used with a trackpad, never for phones.

### Shape

| Thing | Name | Default mode |
| --- | --- | --- |
| Text field, select, textarea | `theme.radius.control` | 12 |
| Button, toggle, tab | `theme.radius.button` | 20 |
| Card, panel, content group | `theme.radius.card` | 20 |
| Dialog, drawer, sheet | `theme.radius.dialog` | 28 |
| Badge, chip, avatar | `theme.radius.badge`, `theme.radius.full` | full |
| Checkbox, tooltip | `theme.radius.checkbox`, `theme.radius.tooltip` | 8 |

The numbers change with `radius` on the provider (`sharp`, `soft`, `round`, `pill`), which is why the name is used and never the number. A surface nested inside another surface has a smaller radius than its parent. `Card` inside `Card` computes this itself.

### Color: pick by role

| Use | Background | Text and icons on it |
| --- | --- | --- |
| Screen | `theme.surface.canvas` (the provider paints it) | `theme.color.text`, `theme.color.textMuted` |
| Card or persistent panel | `<Surface role="surface">` | `theme.color.text`, `theme.color.textMuted` |
| Bar | `<Surface role="navigation">` | `theme.color.text` |
| Menu, sheet, temporary panel | `<Surface role="overlay">` | `theme.color.text` |
| Supporting group | `theme.color.surfaceContainer` | `theme.color.text` |
| Nested emphasis | `theme.color.surfaceContainerHigh` | `theme.color.text` |
| Editable field | drawn by the control | `theme.color.text`, `theme.color.textPlaceholder` |
| Selected navigation item | `theme.color.primaryContainer` | `theme.color.onPrimaryContainer` |
| Solid action or status fill | `theme.color.{intent}Solid` | `theme.color.on{Intent}` only |
| Soft status fill | `theme.color.{intent}Bg` | `theme.color.{intent}Text` |
| Status text or icon on a neutral surface | | `Text tone`, `Icon color`, or `theme.color.{intent}Text` |
| Inverse surface | `theme.color.bgInverse` | `theme.color.textInverse` |
| Scrim over an image | `theme.color.scrim` | `theme.color.onSolid` |
| Disabled | `theme.color.bgDisabled` | `theme.color.textDisabled`, `theme.color.iconDisabled` |

| Line or state | Name |
| --- | --- |
| Decorative border, divider | `theme.color.border`, `theme.color.divider`, or `Separator` |
| Boundary of a control you draw yourself | `theme.color.borderInteractive`. Decorative borders do not reach 3:1. |
| Intent border | `theme.color.border{Intent}`, `theme.color.border{Intent}Strong` |
| Pressed row, selected row | `theme.color.surfaceActive`, `theme.color.surfaceSelected` |
| Pressed solid | `theme.color.{intent}SolidActive` |
| Link | `theme.color.textLink`, underlined |
| Focus ring | `theme.color.ring`; `Pressable` from `native-primitives` draws it |

`{intent}` is `primary`, `success`, `warning`, `danger`, `info` or `accent`; `{Intent}` is the same word capitalized.

- Use the pairs in the table. Any other pairing has not been checked for contrast. Body text needs 4.5:1; control boundaries, icons, focus rings and selected indicators need 3:1.
- A solid fill takes only its own `theme.color.on{Intent}` ink. `theme.color.onWarning` is dark and the others are light, so never hard-code white.
- The solid step is not text ink. Status text uses `theme.color.{intent}Text`, never `theme.color.{intent}Solid` or `theme.color.{intent}`.
- Never use `theme.palette` or a numbered step in application code. Steps exist to be themed.
- Primary is not an error color. Danger is not decoration. Status is never shown by color alone: add an icon or text. Selection is never shown by tint alone.
- Theming means role overrides on `VirtariProvider` or `ThemeScope`: `colors={createBrand({ primary: … })}`, or a map of role names. It never means writing a color into a component.
- React Native text does not inherit color from a `View`. Inside a control, pass a string or `<Text tone="inherit">`, and the control's ink is used.

### Surface modes

A surface mode answers one question: how does a surface separate from what is behind it? Tonal is built in; every other mode is installed on its own (`npx virtari add surface-<mode>`, or the `native-surface-<mode>` package) and exports one mode object: `bordered`, `elevated`, `glass`, `liquidGlass`. The mode is set with `surfaceStyle={…}` once, on `VirtariProvider` or on a `ThemeScope` around one large region. It is never set for a single card or control and never mixed between sibling surfaces. `Surface` and the components resolve every fill, border and shadow for the active mode, so application code never writes a mode's values itself.

| Mode | Separates by | Rules | Why |
| --- | --- | --- | --- |
| `tonal` (default) | lightness | Each nested level is exactly one step from its parent. No border and no shadow on a resting surface. Fields are filled, with a 3:1 line along the bottom edge. | Tone alone is calm and dense, and works the same in light and dark because it never depends on a shadow being visible. |
| `bordered` | line | Canvas and every surface share one fill. Container borders are quiet; control borders are strong (3:1). Never the same weight for both, no resting shadows, and never a border directly inside a bordered parent. | Lines give the sharpest structure for data-heavy screens. |
| `elevated` | shadow | Three levels only: resting, raised, overlay. In dark, height is shown by a lighter surface, because a shadow on black carries no information. | Shadow reads as physical height, which suits card-based layouts. |
| `glass` | blur over the app's own backdrop | Every fill is 82%, which keeps primary and secondary text at 4.5:1 over any backdrop. Solid fills stay opaque. At most two glass layers. No glass field inside a glass card. | Text sits over colors you do not control, so opacity has a calculated floor and is never chosen by eye. |
| `liquid-glass` | blur with a bright rim, floating bars above it | Everything is glass. Bars, menus, sheets and toasts are the thin floating layer: primary text only, hierarchy from size and weight. Cards, tables and fields are thicker (82%), so secondary text stays readable; a field is translucent but never blurred. Controls take their fill from the mode. Buttons and solid fills stay opaque, one tinted element per view. At most two glass layers, and never glass blurred inside glass. | The rim and the blur say what floats, and the floors keep text readable over content you do not control. Use it over colorful, moving content; over a plain canvas it shows nothing and costs a blur per surface. |

A glass mode brings its own material, so nothing else is passed to the provider. What is drawn depends on the device:

| Device | `glass` | `liquidGlass` |
| --- | --- | --- |
| iOS 26 and later | a blur under a tint at the contrast floor | the system's Liquid Glass under the same tint |
| Earlier iOS, web | a blur under the tint | a stronger blur under the tint |
| Android | a nearly opaque tint without blur | a nearly opaque tint without blur |
| Reduce Transparency or higher contrast on | solid surfaces with a border | solid surfaces with a border |

- An overlay always carries a shadow. It floats over unknown content, and that is about stacking, not style.
- A field always has a 3:1 cue: a full border in `bordered` and `liquid-glass`, a bottom line in the other modes. The field component draws it; never remove it and never add a second one.
- `Surface` never blurs inside another glass surface, and it turns secondary text primary on floating liquid glass. Do not work around either.
- For glass bars, content must scroll behind the bar, or there is nothing to blur.

### Elevation and layers

| Thing | Shadow | Layer |
| --- | --- | --- |
| Card, bar, overlay | set by `Surface` or the component | set by the component |
| Your own raised box | `boxShadow: theme.elevation.resting`, `theme.elevation.raised` | |
| Your own floating box | `boxShadow: theme.elevation.floating`, `theme.elevation.modal` | |
| Your own `Portal` | | `theme.layer.docked`, `theme.layer.sticky`, `theme.layer.banner` |

Layer order is sticky < banner < overlay < modal < dropdown < popover < toast < tooltip. Overlays are drawn in a `Portal` and manage their own layer, so application code should almost never write `zIndex`. `zIndex` only orders siblings in React Native; it cannot lift a view above another branch of the tree.

In the default `tonal` mode surfaces have no shadow on purpose. Never add a shadow to make a card visible. If the product wants shadows, install `surface-elevated` and set `surfaceStyle={elevated}` on the provider.

### Type

Use `Text` and `Heading`. The steps are strings:

| `Text size` | 1 | 2 | 3 (default) | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Points | 12 | 14 | 16 | 18 | 20 | 24 | 30 | 36 | 48 |

| `Heading level` | 1 | 2 (default) | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| Points | 36 | 30 | 24 | 20 | 18 | 16 |

- `size` on `Heading` changes the look and keeps the announced level. Heading levels do not skip. One level 1 per screen.
- Weights are `normal`, `medium`, `semibold`, `bold`. In a style, use `theme.type("sm", "medium")`; it carries the family, size, weight and line height together.
- Text is never smaller than step 1 (12).
- On Android a custom family has no synthesized weights, so pass one file per weight in `fonts`.
- Persian and Arabic letters are joined. Do not set `letterSpacing` on text that may be translated.

### Motion

The components already move. Do not add press, hover, enter or exit motion on top of them. For your own movement:

| Spring | Use for | Settles in about |
| --- | --- | --- |
| `quick` | pressing down, a highlight between rows, closing; no bounce | 190 ms |
| `press` | letting go of a press, a toast arriving, a checkmark landing | 340 ms |
| `slide` | menus and popovers opening, a switch knob, a selection indicator, an accordion | 330 ms |
| `settle` | lists making room, disclosure; the default | 350 ms |
| `bud` | a small part arriving: chip, tag, clear button | 400 ms |
| `glide` | dialogs, drawers, sheets, sidebars, a carousel | 430 ms |
| `swell` | growth | 470 ms |
| `gel` | a pulled control swinging back | 600 ms |
| `drag` | following a finger | |

| Need | Write |
| --- | --- |
| Move or scale something | `springTo(value, "settle", reduced)` |
| Fade, or change a color | `fadeTo(value, "fast")` with a duration name: `fastest` 50, `fast` 100, `normal` 200, `slow` 300, `slower` 400, `slowest` 500 |
| Open and close content in the page | `Collapse` |
| Show and hide an overlay | `usePresence` with `Overlay` |
| Follow a finger past the end | `rubberBand(offset, limit)` |

- Pass `useReducedMotion()` as `reduced`. Movement then lands at once and a fade stays short. The provider follows the device setting.
- Springs move things. Never put a spring on opacity or color.
- Exits are shorter than entrances and never bounce.
- Animate `transform` and `opacity`. Not width, height, margins or offsets.
- Nothing moves by itself for over five seconds without a pause control, except a busy indicator.
- A gesture is never the only way. Add buttons or `accessibilityActions` that do the same.

### Breakpoints

`theme.breakpoint.sm` 640, `theme.breakpoint.md` 768, `theme.breakpoint.lg` 1024, `theme.breakpoint.xl` 1280. No other widths. Prefer `Row`, `Col` and `Grid`, which already react to rotation and split screen, over reading the window yourself.

## Layout rules that prevent overlap

Overlapping components always come from taking a box out of the layout or from sizing it by hand. These rules remove both causes.

1. Every group of siblings is laid out by one parent that is a `Stack`, `Cluster`, `Row`, `Grid` or a flex `View` with a `gap` from the theme.
2. Application content is never `position: "absolute"`, and never uses `StyleSheet.absoluteFill`. Things that float use `Dialog`, `Drawer`, `Popover`, `DropdownMenu`, `Tooltip` or a toast. For words on a picture, use `ImageBackground` with a `theme.color.scrim` layer around the words.
3. No negative margins, no negative insets and no fixed `translateX` or `translateY` nudges. Movement by a gesture or an animation is fine.
4. No fixed height on anything that contains text. Use `minHeight` with a size role.
5. No fixed widths on containers. Use the width roles, `Container`, `Col` spans, `Grid minItemWidth`, percentages or `flex`.
6. A row that can run out of room must wrap (`Cluster` wraps by default), or its text gets `flexShrink: 1` and truncates. In React Native a `Text` in a row does not shrink by itself and pushes its siblings off the screen.
7. A `View` stretches its children across a column. A button that should hug its label goes in a `Cluster`.
8. Every screen is checked at 320 points. Nothing scrolls sideways except a table or a carousel in its own scroller.

## Touch, safe area and keyboard

- Everything pressable has a target of at least 44 by 44 points. `Pressable` from `native-primitives` and every Virtari control extend a small drawing to that size by themselves, up to the parent's edge on Android. Leave 8 between small neighbours so their areas do not overlap.
- Put the main action where a thumb reaches, near the bottom. Put a destructive action away from it.
- Wrap each screen in `SafeAreaView` from react-native-safe-area-context, or use `useSafeAreaInsets()`. Never write a status bar or home indicator height. If the navigator's header or a bottom bar already covers an edge, leave that edge out with `edges`.
- When a bar floats over the content, pad the end of the scroller by the bar's measured height plus the inset, so the last row can be reached.
- A form sits in a `ScrollView` with `keyboardShouldPersistTaps="handled"`, or the first tap on a button only closes the keyboard. Use `automaticallyAdjustKeyboardInsets` or `KeyboardAvoidingView` so the focused field stays above the keyboard, and test it on a small phone.
- Give each text field the right `keyboardType`, `autoComplete`, `textContentType` and `returnKeyType`.
- Do not nest a vertical scroller in another. Do not put a horizontal drag control inside a horizontal scroller.

## Text scaling

- People enlarge text up to about three times on iOS and two times on Android. The layout must hold: boxes grow, rows wrap, screens scroll.
- Never set `allowFontScaling={false}`, and never cap `maxFontSizeMultiplier` below 2.
- Never give text `numberOfLines` when the cut words are not available elsewhere.
- Longest language first: German and Finnish run about a third longer than English.

## Right-to-left

- Use `marginStart`, `paddingEnd`, `start`, `end`, `borderTopStartRadius`. Never left and right.
- Rows mirror by themselves. Transforms, gestures and measured positions do not: multiply by `useDirection() === "rtl" ? -1 : 1`.
- Icons that point along the reading direction get `directional`: `<Icon icon={IconArrowRight} directional />`. Checkmarks, clocks, logos and media controls do not mirror.
- `Text align="start"` follows the direction. React Native's own `textAlign` has no `start`.
- Persian and Arabic text needs a font that has its letters and enough line height; `Text` keeps 1.5 for body text.

## Accessibility

- Every control has a role, a name and a state. The components bring the role and the state; you bring the name: a `Field` with a label, or `accessibilityLabel`. A placeholder is not a name.
- An icon alone is hidden from screen readers. Give it `label` when it carries meaning by itself.
- Words built into a component have an English default and a prop. Pass them in the app's language.
- Errors are text next to the field, through `Field`, not only a red line.
- After every change of screen or overlay, focus lands somewhere sensible. Virtari overlays return it to their trigger.
- Reading order follows the order of the code. Do not reverse rows to change the look.

## Checked rules

<!-- virtari-rules:start area="react-native" checker="node src/virtari/ai/virtari-native-check.mjs" -->
| ID | Name | Fails on | Do instead |
| --- | --- | --- | --- |
| VDN001 | raw-color | hex, `rgb()`, `hsl()`, a gradient string or a named color in styles, color props or anywhere in code; `PlatformColor` and `DynamicColorIOS` | a color role from the tables above |
| VDN002 | raw-spacing | literal numbers in margin, padding, gap or insets, also added to an inset or a token; strokes other than 1 and 2; a token scaled by an arbitrary factor; a raw `gap` or `padding` prop | a spacing role or `theme.space` |
| VDN003 | raw-size | literal numbers in width, height, their minimum and maximum, and `flexBasis`; a numeric `size` prop on a Virtari component | `theme.size`, `theme.layout`, a size prop, `%` or `flex` |
| VDN004 | raw-radius | any literal radius, in a style or a `radius` prop | a `theme.radius` role |
| VDN005 | raw-shadow | a hand-written `boxShadow` or `filter`, and the `shadow*` and `elevation` styles with literal values | `Surface` or `theme.elevation` |
| VDN006 | raw-typography | literal font size, line height, weight, family or letter spacing; numbers given to `theme.type()` | `Text`, `Heading`, `theme.type()` |
| VDN007 | raw-z-index | any layer number other than `0`, `1`, `-1` | a `theme.layer` role |
| VDN008 | raw-motion | `withTiming` or `withSpring` with literal numbers, an easing or no config; literal delays and durations; endless `withRepeat`; `Animated` and `LayoutAnimation` from react-native | `springTo`, `fadeTo` |
| VDN010 | unknown-token | a theme name that is not installed, such as `theme.color.foo`, an unknown spring or an unknown role in `colors` | a real name; the checker suggests the closest |
| VDN014 | unknown-breakpoint | comparing the window width with a number | `theme.breakpoint` |
| VDN015 | primitive-color | `theme.palette` and numbered color steps | a semantic color role |
| VDN020 | physical-direction | `marginLeft`, `paddingRight`, `left`, `right`, `borderTopLeftRadius`, `textAlign: "left"` | start and end |
| VDN021 | out-of-flow | `position: "absolute"`, `StyleSheet.absoluteFill` | layout primitives and overlay components |
| VDN022 | displaced-box | negative margins, negative insets, a fixed `translateX` or `translateY` | change the parent's gap or padding role |
| VDN025 | surface-mode | `surfaceStyle` on a `ThemeScope` around a single card, field or control | set the mode once, on the app or a large region |
| VDN026 | own-glass | importing `expo-blur`, `expo-glass-effect` or another blur package; `backdropFilter` | `Surface`, and a glass mode on the provider: `surfaceStyle={glass}` |
| VDN030 | raw-element | `Text`, `TextInput`, `Pressable`, `Touchable*`, `Switch`, `Modal`, `Button`, `Alert`, `ActivityIndicator` or `SafeAreaView` from react-native; control roles and press handlers on a `View` or a `Text` | the Virtari component |
| VDN031 | package-import | importing `@virtari-packages/*` in a project that has `virtari.json` | import from the local target |
| VDN032 | unnamed-control | a field with no `Field` around it and no `accessibilityLabel`; an icon-only or empty button with no `accessibilityLabel` | a `Field` with a label, or `accessibilityLabel` |
| VDN033 | text-scaling-off | `allowFontScaling={false}`, `maxFontSizeMultiplier` below 2 | let the box grow |
| VDN034 | fixed-text-box | a fixed `height` on a box that holds text, except scrollers | `minHeight` with a size role |
| VDN035 | icon-index-import | importing from `@tabler/icons-react-native` itself | import each icon by its own path |
| VDN036 | bare-text | words directly inside a `View`, `ScrollView` or `Surface`, which crash the app | `Text` or `Heading` |
| VDN090 | allow-without-reason | a `virtari-allow` comment with no rule ID, more than one rule ID, a reason shorter than three words, or no matching finding | write the reason, or delete the comment |
<!-- virtari-rules:end -->

The checker reads `.ts`, `.tsx`, `.js` and `.jsx`. It follows constants and style tables inside one file. It does not read tests, declaration and config files, the installed Virtari source, or `ios`, `android`, `dist`, `build` and `coverage` at the project root. Drawing geometry in `react-native-svg` elements is not checked.

## Exceptions

A rule may be waived for one finding, with a reason, and only when no token or component can express the need:

```tsx
// virtari-allow VDN021: chart cursor follows the finger inside the canvas
const cursor = { position: "absolute" } as const;
```

In JSX write `{/* virtari-allow VDN003: map tile has a fixed drawing size */}` on the line above. The comment must be one line, directly above the line it covers or trailing on it, with exactly one rule ID and a reason of at least three words. One comment waives one finding. Every exception is printed in the check output, a malformed or unused comment fails (VDN090, which cannot itself be waived), and `--no-allow` ignores all of them for an audit.

An agent must not add an exception to make a check pass; it must ask the person first. A badge on a card corner, a dot on an avatar and a centred element are not reasons: the recipes above cover them.

When a design genuinely needs a value that no token expresses, the fix is to add the token to the Virtari source as a design-system change, then use it.

## What the checker cannot see

These still need eyes, and step 4 of the loop exists for them:

- whether the right role was chosen (a `danger` fill on a decorative badge passes the checker)
- whether a surface mode's rules hold: one step between nested levels, no double borders, at most two glass layers
- contrast of a pairing that is not in the color table
- overlap caused by content, such as a long translated label in a narrow row, or by enlarged text
- raw values that arrive at runtime, from another file, or as numeric props such as `minItemWidth`
- whether the keyboard covers the focused field, and whether a bar covers the last row
- touch targets that overlap, and gestures that fight a scroller
- the reading order, focus after an overlay closes, heading levels and screen-reader wording
- whether a gesture has another way to do the same
- anything that differs between the web preview and a phone: blur, shadows, haptics, fonts, momentum

````

## native/scripts/virtari-native-check.mjs

```tsx
#!/usr/bin/env node
// Virtari Native design-rule checker. One file, so an app can copy it. It needs
// only the project's own `typescript`, which every Expo TypeScript app has.
// Every rule is documented under the same ID in docs/design-rules.md, and
// scripts/tests/design-rules.test.mjs keeps both in step.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

/* Numbers match the web checker (VDS) where the rule is the same. */
export const RULES = {
  VDN001: { name: "raw-color", fix: "Use a semantic color role such as theme.color.text, theme.color.surfaceContainer or theme.color.border, or a tone or color prop. Never write hex, rgb(), hsl(), a named color or PlatformColor. To rebrand, pass createBrand() or role overrides to colors on VirtariProvider." },
  VDN002: { name: "raw-spacing", fix: "Use a spacing role (theme.spacing.stackGap, theme.spacing.surfacePaddingInline, ...), a theme.space[...] step, or the gap prop of a layout component." },
  VDN003: { name: "raw-size", fix: "Use theme.size.* for control heights, theme.layout.* for widths, a size prop, a percentage or flex, or let content size the box." },
  VDN004: { name: "raw-radius", fix: "Use a radius role such as theme.radius.control, theme.radius.button, theme.radius.card or theme.radius.full." },
  VDN005: { name: "raw-shadow", fix: "Use Surface, which casts the right shadow for the surface mode, or boxShadow with theme.elevation.flat|resting|raised|floating|modal. Do not use shadowOffset, shadowOpacity, shadowRadius or elevation." },
  VDN006: { name: "raw-typography", fix: "Use Text and Heading with their size, weight and leading props, or theme.type(\"sm\", \"medium\")." },
  VDN007: { name: "raw-z-index", fix: "Use a layer role: theme.layer.docked|sticky|banner|overlay|modal|dropdown|popover|toast|tooltip. Only 0, 1 and -1 may be written literally." },
  VDN008: { name: "raw-motion", fix: "Use springTo(value, \"settle\", reduced) for movement and fadeTo(value, \"fast\") for opacity and color, from native-utils. Do not write durations, delays, easings or spring numbers, and do not loop: Spinner, Skeleton and Progress already do." },
  VDN010: { name: "unknown-token", fix: "This name does not exist in the installed Virtari theme. Pick a real one from the token tables; do not guess names." },
  VDN014: { name: "unknown-breakpoint", fix: "Compare the window width with theme.breakpoint.sm|md|lg|xl|2xl (640, 768, 1024, 1280, 1536) only." },
  VDN015: { name: "primitive-color", fix: "Use a semantic role (theme.color.text, theme.color.surface*, theme.color.{intent}Bg|Solid|Text, theme.color.border{Intent}, theme.color.on{Intent}) instead of theme.palette or a numbered step. Steps exist to be themed, not consumed." },
  VDN020: { name: "physical-direction", fix: "Use start and end so the layout survives right-to-left: marginStart, paddingEnd, start, end, borderStartWidth, borderTopStartRadius, and align=\"start\" on Text." },
  VDN021: { name: "out-of-flow", fix: "Do not position application content with absolute or StyleSheet.absoluteFill; it is the main cause of overlapping components. Use Stack, Cluster, Row, Grid or the overlay components (Dialog, Drawer, Popover, Tooltip, Toast), which position themselves. A corner badge goes at the end of a Cluster with justify between in the card header." },
  VDN022: { name: "displaced-box", fix: "Do not move a box out of its layout slot with a negative margin, a negative inset or a fixed translate. Change the gap or padding role on the parent instead." },
  VDN025: { name: "surface-mode", fix: "Set surfaceStyle once, to a mode object such as {bordered}, on VirtariProvider or on a ThemeScope around a large region. Never set it for a single card, field or control, and never mix modes between sibling surfaces." },
  VDN026: { name: "own-glass", fix: "Glass comes from Surface and from the components that use it. Pass a glass mode to VirtariProvider, such as surfaceStyle={glass} from native-surface-glass; never draw a BlurView, a GlassView or a backdropFilter in application code." },
  VDN030: { name: "raw-element", fix: "Use the Virtari component instead of the React Native one, a role attribute or a press handler on a non-interactive element." },
  VDN031: { name: "package-import", fix: "This project owns its Virtari source. Import from the local target named in virtari.json, not from the published @virtari-packages scope." },
  VDN032: { name: "unnamed-control", fix: "Give the control an accessible name: a Field or *Field component with a label around it, or a non-empty accessibilityLabel. A placeholder is not a name. Icon-only buttons always need accessibilityLabel." },
  VDN033: { name: "text-scaling-off", fix: "Never turn off or cap text scaling below 2. Let the box grow: minHeight instead of height, and rows that wrap." },
  VDN034: { name: "fixed-text-box", fix: "Never give a box that holds text a fixed height. Use minHeight with a size role, so the box grows when text wraps or the person enlarges it." },
  VDN035: { name: "icon-index-import", fix: "Import each icon by itself: import IconCheck from \"@tabler/icons-react-native/IconCheck\". The package index loads thousands of icons." },
  VDN036: { name: "bare-text", fix: "React Native crashes on text outside a text component. Wrap it in Text or Heading." },
  VDN090: { name: "allow-without-reason", fix: "Write the exception as a one-line comment directly above the line: `virtari-allow VDN0NN: <why this case cannot follow the rule>`, with one rule ID and a reason of at least three words. One comment waives one finding." },
};

/* What to use instead of each React Native export. */
const RAW_ELEMENTS = {
  Text: "Text or Heading from native-text",
  TextInput: "Input, Textarea, NumberInput, PasswordInput or OtpInput",
  Pressable: "Button, Toggle, an interactive Card, or Pressable from native-primitives",
  Switch: "Switch from native-switch",
  Modal: "Dialog, AlertDialog or Drawer",
  Button: "Button from native-button",
  Alert: "AlertDialog for a question, or a toast for a message",
  ActivityIndicator: "Spinner from native-spinner, or loading on Button",
  SafeAreaView: "SafeAreaView from react-native-safe-area-context",
};
const rawElement = (name) => RAW_ELEMENTS[name] ?? (/^Touchable/.test(name) ? RAW_ELEMENTS.Pressable : null);

const SKIP_DIRECTORIES = new Set(["node_modules", ".git", ".expo", ".turbo", ".cache", ".agents", ".virtari", ".claude", ".cursor", ".github", "__tests__", "__mocks__"]);
// Native projects and build output sit at the project root only; `src/ios` may be a route.
const ROOT_SKIP_DIRECTORIES = new Set(["ios", "android", "dist", "build", "web-build", "coverage"]);
const EXTENSIONS = new Set([".tsx", ".jsx", ".ts", ".js", ".mjs", ".cjs", ".mts", ".cts"]);

const NAMED_COLORS = new Set("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(" "));

const COLOR_PROPERTY = /^(color|backgroundColor|tintColor|overlayColor|border\w*Color|outlineColor|textDecorationColor|experimental_backgroundImage|backgroundImage)$/;
const SPACING_PROPERTY = /^(margin|padding)(Top|Bottom|Left|Right|Start|End|Horizontal|Vertical|Block|Inline|BlockStart|BlockEnd|InlineStart|InlineEnd)?$|^(gap|rowGap|columnGap|top|bottom|left|right|start|end)$|^inset(Block|Inline)?(Start|End)?$/;
const INSET_PROPERTY = /^(top|bottom|left|right|start|end)$|^inset/;
const SIZE_PROPERTY = /^(min|max)?(Width|Height)$|^(width|height|flexBasis)$/;
const RADIUS_PROPERTY = /^border\w*Radius$/;
const SHADOW_PROPERTY = /^(boxShadow|elevation|filter|shadow(Color|Offset|Opacity|Radius)|textShadow(Color|Offset|Radius))$/;
const TYPE_PROPERTY = /^(fontSize|lineHeight|letterSpacing|fontWeight|fontFamily)$/;
const STROKE_PROPERTY = /^(border\w*|outline)Width$/;
const MOTION_PROPERTY = /^(transition|animation)(Duration|Delay|TimingFunction)$/;
const PHYSICAL_PROPERTY = /^(left|right)$|^(margin|padding)(Left|Right)$|^border(Left|Right)(Width|Color)$|^border(Top|Bottom)(Left|Right)Radius$/;
const COLOR_PROP = /^(color|fill|stroke|backgroundColor|tintColor|\w+Color)$/;
const STYLE_PROP = /^style$|Style$/;
const HEX_COLOR = /^#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})$/i;
const COLOR_FUNCTION = /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\(/i;
const SCROLLERS = /^(ScrollView|FlatList|SectionList|VirtualizedList|FlashList|ScrollArea|KeyboardAwareScrollView)$/;
// OtpInput, FileUpload and LanguagePicker name themselves, so they are not listed.
const FIELD_CONTROLS = /^(Input|Textarea|PasswordInput|NumberInput|PhoneInput|TagInput|SelectTrigger|Slider|Switch|Checkbox|RadioGroup|ColorPicker|DatePicker|SegmentedControl)$/;
const FIELD_WRAPPERS = /Field|^(FormItem|FormControl|Label)$/;
const GLASS_MODULES = /^(expo-blur|expo-glass-effect|@react-native-community\/blur|@callstack\/liquid-glass|react-native-blur)(\/|$)/;

const fail = (message) => { throw Object.assign(new Error(message), { isUserError: true }); };
const toPosix = (value) => value.split(path.sep).join("/");

/* ── Names ───────────────────────────────────────────────────────────────── */

function levenshtein(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

function nearest(name, candidates, count = 3) {
  // Words in any order: `mutedText` is one swap away from `textMuted`.
  const words = (value) => value.split(/(?=[A-Z])|[-_]/).map((word) => word.toLowerCase());
  const own = words(name), sorted = [...own].sort().join("");
  return [...candidates]
    .map((candidate) => {
      const theirs = words(candidate);
      const shared = own.filter((word) => theirs.includes(word)).length;
      return [Math.min(levenshtein(name.toLowerCase(), candidate.toLowerCase()), levenshtein(sorted, [...theirs].sort().join(""))) - shared * 2, candidate];
    })
    .sort((x, y) => x[0] - y[0] || (x[1] < y[1] ? -1 : 1))
    .slice(0, count)
    .map((entry) => entry[1]);
}

/* ── TypeScript, borrowed from the project ───────────────────────────────── */

export function loadTypeScript(cwd = process.cwd()) {
  for (const from of [path.join(path.resolve(cwd), "package.json"), fileURLToPath(import.meta.url)]) {
    try {
      const found = createRequire(from)("typescript");
      if (typeof found.createSourceFile === "function") return found;
    } catch { /* try the next place */ }
  }
  return fail("The check reads code with the TypeScript parser and could not find it. Run `npx expo install --dev typescript`.");
}

/* ── Inventory: what the installed theme actually defines ────────────────── */

/** Reads a literal object without running it. */
/** The value of a literal. `scope` holds the constants declared before it, which a table may name or spread. */
function evaluate(ts, node, scope = {}) {
  if (!node) return undefined;
  if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node) || ts.isSatisfiesExpression(node)) return evaluate(ts, node.expression, scope);
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) return -evaluate(ts, node.operand, scope);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map((element) => evaluate(ts, element, scope));
  if (ts.isIdentifier(node)) return scope[node.text];
  if (ts.isPropertyAccessExpression(node)) return evaluate(ts, node.expression, scope)?.[node.name.text];
  if (ts.isObjectLiteralExpression(node)) {
    const result = {};
    for (const property of node.properties) {
      if (ts.isPropertyAssignment(property)) result[property.name.text] = evaluate(ts, property.initializer, scope);
      else if (ts.isSpreadAssignment(property)) Object.assign(result, evaluate(ts, property.expression, scope));
    }
    return result;
  }
  return undefined;
}

/** `theme.<group>` and the generated table its names come from. */
const GROUPS = {
  color: (data) => data.colors?.light, space: (data) => data.space, spacing: (data) => data.spacing, size: (data) => data.pointerSizes,
  radius: (data) => data.radii?.soft, shadow: (data) => data.shadows, elevation: (data) => data.elevation, layer: (data) => data.layers,
  layout: (data) => data.layout, breakpoint: (data) => data.breakpoints, focusRing: (data) => data.focusRing, opacity: (data) => data.opacity,
  stateOpacity: (data) => data.stateOpacity, fontSize: (data) => data.fontSizes, fontWeight: (data) => data.fontWeights,
  leading: (data) => data.leading, tracking: (data) => data.tracking, duration: (data) => data.durations, easing: (data) => data.easings,
};

export function readInventory(ts, directory) {
  const read = (name) => {
    const file = path.join(directory, name);
    return existsSync(file) ? ts.createSourceFile(name, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true) : null;
  };
  const generated = read("generated.ts"), theme = read("createTheme.ts"), surfaces = read("surfaces.ts");
  if (!generated || !theme) return null;
  const data = {};
  for (const source of [generated, theme]) for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) data[declaration.name.text] = evaluate(ts, declaration.initializer, data);
  }
  const members = (source, name) => source?.statements.find((node) => ts.isInterfaceDeclaration(node) && node.name.text === name)?.members.map((member) => member.name.text) ?? [];
  const groups = Object.fromEntries(Object.entries(GROUPS).map(([group, pick]) => [group, Object.keys(pick(data) ?? {})]).filter(([, names]) => names.length));
  const tables = members(surfaces, "SurfaceTable");
  if (tables.length) groups.surface = tables;
  return { data, groups, keys: members(theme, "Theme"), springs: Object.keys(data.springLaws ?? {}) };
}

const TOKEN_FOLDERS = ["lib/native-tokens", "lib/tokens", "native-tokens/src", "native-tokens"];

function findInventory(ts, root, target, given) {
  const candidates = given.length ? given.flatMap((entry) => ["", ...TOKEN_FOLDERS].map((folder) => path.resolve(root, entry, folder))) : [];
  if (!given.length) {
    if (target) candidates.push(...TOKEN_FOLDERS.map((folder) => path.join(target, folder)));
    for (let directory = root; ; directory = path.dirname(directory)) {
      candidates.push(path.join(directory, "node_modules/@virtari-packages/native-tokens/src"), path.join(directory, "packages/native-tokens/src"));
      if (directory === path.dirname(directory)) break;
    }
  }
  for (const candidate of candidates) {
    const inventory = readInventory(ts, candidate);
    if (inventory) return inventory;
  }
  return null;
}

/* ── One file ────────────────────────────────────────────────────────────── */

function checkSource(ts, file, context, emit) {
  const { inventory } = context;
  const source = ts.createSourceFile(file.absolute, file.text, ts.ScriptTarget.Latest, true, /x$/.test(file.extension) || file.extension === ".js" ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const K = ts.SyntaxKind;
  const at = (node) => node.getStart(source);
  const report = (rule, message, node) => emit(rule, message, at(node));

  /* Bindings, found by walking up the scopes. */
  const scopes = new Map();
  const isFunction = (node) => ts.isFunctionLike(node);
  const scopeOf = (node) => {
    let current = node;
    while (current.parent && !ts.isSourceFile(current) && !ts.isBlock(current) && !isFunction(current) && !ts.isForStatement(current) && !ts.isForOfStatement(current) && !ts.isForInStatement(current) && !ts.isCaseBlock(current) && !ts.isCatchClause(current)) current = current.parent;
    return current;
  };
  const declare = (scope, name, binding) => {
    if (!scopes.has(scope)) scopes.set(scope, new Map());
    if (!scopes.get(scope).has(name)) scopes.get(scope).set(name, binding);
  };
  const declarePattern = (scope, name, binding) => {
    if (ts.isIdentifier(name)) { declare(scope, name.text, binding); return; }
    for (const element of name.elements) {
      if (!ts.isBindingElement(element)) continue;
      const key = element.propertyName ?? element.name;
      const step = element.dotDotDotToken ? undefined : ts.isObjectBindingPattern(name) && (ts.isIdentifier(key) || ts.isStringLiteralLike(key) || ts.isNumericLiteral(key)) ? key.text : null;
      declarePattern(scope, element.name, { ...binding, path: step === undefined ? binding.path : [...binding.path, step], element });
    }
  };
  const strings = [];
  const collect = (node) => {
    if (ts.isImportDeclaration(node)) {
      const module = node.moduleSpecifier.text, clause = node.importClause;
      const typeOnly = Boolean(clause?.isTypeOnly);
      if (clause?.name) declare(source, clause.name.text, { kind: "import", module, name: "default", typeOnly });
      const named = clause?.namedBindings;
      if (named && ts.isNamespaceImport(named)) declare(source, named.name.text, { kind: "import", module, name: "*", typeOnly });
      else if (named) for (const element of named.elements) declare(source, element.name.text, { kind: "import", module, name: (element.propertyName ?? element.name).text, typeOnly: typeOnly || element.isTypeOnly });
    } else if (ts.isVariableDeclaration(node)) {
      declarePattern(scopeOf(node), node.name, { kind: "variable", init: node.initializer, type: node.type, path: [], constant: Boolean(node.parent.flags & ts.NodeFlags.Const) });
    } else if (ts.isParameter(node)) {
      declarePattern(node.parent, node.name, { kind: "parameter", parameter: node, type: node.type, path: [] });
    } else if (ts.isFunctionDeclaration(node) && node.name) {
      declare(scopeOf(node.parent), node.name.text, { kind: "function", init: node, path: [] });
    }
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) || node.kind === K.RegularExpressionLiteral) strings.push([node.getStart(source), node.end]);
    ts.forEachChild(node, collect);
  };
  collect(source);
  const lookup = (identifier) => {
    for (let scope = identifier.parent; scope; scope = scope.parent) {
      const found = scopes.get(scope)?.get(identifier.text);
      if (found) return found;
    }
    return null;
  };

  const strip = (node) => {
    let current = node;
    while (current && (ts.isParenthesizedExpression(current) || ts.isAsExpression(current) || ts.isSatisfiesExpression(current) || ts.isNonNullExpression(current))) current = current.expression;
    return current;
  };
  /** The import behind a name: `Text`, `RN.Text`, or null. */
  const imported = (node) => {
    if (!node) return null;
    if (ts.isIdentifier(node)) {
      const binding = lookup(node);
      return binding?.kind === "import" ? { module: binding.module, name: binding.name === "default" || binding.name === "*" ? node.text : binding.name } : null;
    }
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
      const binding = lookup(node.expression);
      if (binding?.kind !== "import") return null;
      return { module: binding.module, name: node.name.text, owner: binding.name === "*" ? "*" : binding.name === "default" ? node.expression.text : binding.name };
    }
    return null;
  };
  const isCallTo = (node, name) => ts.isCallExpression(node) && ((ts.isIdentifier(node.expression) && (node.expression.text === name || imported(node.expression)?.name === name)) || (ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === name));
  const isStyleSheet = (node, method) => ts.isPropertyAccessExpression(node) && node.name.text === method && ts.isIdentifier(node.expression) && (node.expression.text === "StyleSheet" || imported(node.expression)?.name === "StyleSheet");

  /** The path from the theme to this expression: `theme.color.text` is ["color", "text"]. Null when it is not the theme. */
  const themePath = (input, depth = 0) => {
    const node = strip(input);
    if (!node || depth > 12) return null;
    if (ts.isIdentifier(node)) return bindingPath(lookup(node), depth);
    if (ts.isCallExpression(node)) {
      if (isCallTo(node, "useTheme") || isCallTo(node, "createTheme")) return [];
      if (isCallTo(node, "useMemo") && node.arguments[0]) { const [only] = returned(node.arguments[0]); return only ? themePath(only, depth + 1) : null; }
      return null;
    }
    if (ts.isPropertyAccessExpression(node)) {
      if (node.name.text === "theme" && ts.isCallExpression(node.expression) && isCallTo(node.expression, "useEnvironment")) return [];
      const base = themePath(node.expression, depth + 1);
      return base && [...base, node.name.text];
    }
    if (ts.isElementAccessExpression(node)) {
      const base = themePath(node.expression, depth + 1);
      const key = strip(node.argumentExpression);
      return base && [...base, ts.isStringLiteralLike(key) || ts.isNumericLiteral(key) ? key.text : null];
    }
    return null;
  };
  const bindingPath = (binding, depth = 0) => {
    if (!binding || binding.kind === "import" || binding.kind === "function") return null;
    let base = null;
    if (binding.type && /^Theme$/.test(binding.type.getText(source))) base = [];
    // `({ theme }: { theme: Theme })`, or the same through an interface of this file.
    else if (binding.type && binding.path.length && isThemeType(memberType(binding.type, binding.path[0]))) return binding.path.slice(1);
    else if (binding.kind === "variable" && binding.init) base = themePath(binding.init, depth + 1);
    else if (binding.kind === "parameter") {
      const owner = binding.parameter.parent;
      if (owner.parameters[0] === binding.parameter && ts.isCallExpression(owner.parent) && isCallTo(owner.parent, "createStyles")) base = [];
    }
    return base && [...base, ...binding.path];
  };

  const isThemeType = (type) => Boolean(type && type.getText(source) === "Theme");
  const memberType = (type, name) => {
    const shape = ts.isTypeReferenceNode(type) ? source.statements.find((node) => (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name.text === type.getText(source)) : type;
    const members = shape && (shape.members ?? (shape.type && ts.isTypeLiteralNode(shape.type) ? shape.type.members : null));
    return members?.find((member) => ts.isPropertySignature(member) && member.name.getText(source) === name)?.type ?? null;
  };

  /** Expressions a function returns. */
  function returned(node) {
    const fn = strip(node);
    if (!fn || !isFunction(fn) || !fn.body) return [];
    if (!ts.isBlock(fn.body)) return [fn.body];
    const out = [];
    const visit = (child) => {
      if (isFunction(child)) return;
      if (ts.isReturnStatement(child)) { if (child.expression) out.push(child.expression); return; }
      ts.forEachChild(child, visit);
    };
    visit(fn.body);
    return out;
  }
  const followed = (binding) => {
    if (!binding || (binding.kind !== "variable" && binding.kind !== "function") || !binding.init) return null;
    let node = binding.init;
    for (const step of binding.path) {
      const object = objectOf(node);
      node = step === null ? null : object && propertyOf(object, step);
      if (!node) return null;
    }
    return node;
  };
  const propertyOf = (object, name) => {
    for (const property of object.properties) {
      if (ts.isPropertyAssignment(property) && property.name.text === name) return property.initializer;
      if (ts.isShorthandPropertyAssignment(property) && property.name.text === name) return property.name;
    }
    return null;
  };
  /** The object literal behind a style table or a lookup constant. */
  function objectOf(input, depth = 0) {
    const node = strip(input);
    if (!node || depth > 8) return null;
    if (ts.isObjectLiteralExpression(node)) return node;
    if (ts.isIdentifier(node)) { const init = followed(lookup(node)); return init ? objectOf(init, depth + 1) : null; }
    if (ts.isCallExpression(node)) {
      if (isStyleSheet(node.expression, "create")) return objectOf(node.arguments[0], depth + 1);
      if (isCallTo(node, "createStyles")) { const [only] = returned(node.arguments[0]); return only ? objectOf(only, depth + 1) : null; }
      if (isCallTo(node, "useMemo")) { const [only] = returned(node.arguments[0]); return only ? objectOf(only, depth + 1) : null; }
      if (ts.isIdentifier(node.expression)) {
        const init = followed(lookup(node.expression));
        if (init && ts.isCallExpression(strip(init))) return objectOf(init, depth + 1);
        if (init) { const [only] = returned(init); return only ? objectOf(only, depth + 1) : null; }
      }
    }
    if (ts.isPropertyAccessExpression(node)) {
      const base = objectOf(node.expression, depth + 1);
      const value = base && propertyOf(base, node.name.text);
      return value ? objectOf(value, depth + 1) : null;
    }
    return null;
  }

  /** Every style object an expression can produce. */
  const styleObjects = (input, animated = false, depth = 0, out = []) => {
    const node = strip(input);
    if (!node || depth > 10) return out;
    const more = (child, moving = animated) => styleObjects(child, moving, depth + 1, out);
    if (ts.isObjectLiteralExpression(node)) {
      out.push({ object: node, animated });
      for (const property of node.properties) if (ts.isSpreadAssignment(property)) more(property.expression);
    } else if (ts.isArrayLiteralExpression(node)) node.elements.forEach((element) => more(ts.isSpreadElement(element) ? element.expression : element));
    else if (ts.isConditionalExpression(node)) { more(node.whenTrue); more(node.whenFalse); }
    else if (ts.isBinaryExpression(node)) { more(node.left); more(node.right); }
    else if (isFunction(node)) returned(node).forEach((value) => more(value));
    else if (ts.isIdentifier(node)) { const init = followed(lookup(node)); if (init && !isFunction(init)) more(init); }
    else if (ts.isCallExpression(node)) {
      if (isCallTo(node, "useAnimatedStyle")) returned(node.arguments[0]).forEach((value) => more(value, true));
      else if (isCallTo(node, "useMemo")) returned(node.arguments[0]).forEach((value) => more(value));
      else if (isStyleSheet(node.expression, "flatten") || isStyleSheet(node.expression, "compose")) node.arguments.forEach((argument) => more(argument));
      else if (ts.isIdentifier(node.expression)) { const init = followed(lookup(node.expression)); if (init && isFunction(strip(init))) returned(init).forEach((value) => more(value)); }
    } else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      if (themePath(node)) return out;
      const table = objectOf(node.expression);
      if (!table) return out;
      const key = ts.isPropertyAccessExpression(node) ? node.name.text : ts.isStringLiteralLike(strip(node.argumentExpression)) ? strip(node.argumentExpression).text : null;
      if (key !== null) { const value = propertyOf(table, key); if (value) more(value); }
      else for (const property of table.properties) if (ts.isPropertyAssignment(property)) more(property.initializer);
    }
    return out;
  };

  /** Literal values an expression can take, with constants of this file followed. */
  const literals = (input, depth = 0, inSum = false, via = null, out = []) => {
    const node = strip(input);
    if (!node || depth > 8) return out;
    const push = (value, extra) => out.push({ value, node: via ?? node, inSum, ...extra });
    const more = (child, sum = inSum) => literals(child, depth + 1, sum, via, out);
    if (ts.isNumericLiteral(node)) push(Number(node.text));
    else if (ts.isStringLiteralLike(node)) push(node.text);
    else if (ts.isTemplateExpression(node)) push(node.head.text + node.templateSpans.map((span) => ` ${span.literal.text}`).join(""), { template: true });
    else if (ts.isPrefixUnaryExpression(node) && node.operator === K.MinusToken) {
      const before = out.length;
      more(node.operand);
      for (let index = before; index < out.length; index += 1) if (typeof out[index].value === "number") out[index].value *= -1;
    } else if (ts.isConditionalExpression(node)) { more(node.whenTrue); more(node.whenFalse); }
    else if (ts.isBinaryExpression(node)) {
      const kind = node.operatorToken.kind;
      if (kind === K.BarBarToken || kind === K.QuestionQuestionToken) { more(node.left); more(node.right); }
      else if (kind === K.AmpersandAmpersandToken) more(node.right);
      else if (kind === K.PlusToken || kind === K.MinusToken) { more(node.left, true); more(node.right, true); }
      else if (kind === K.AsteriskToken || kind === K.SlashToken) {
        const sides = [node.left, node.right];
        const [plain, other] = usesTheme(sides[0]) ? [sides[1], sides[0]] : [sides[0], sides[1]];
        if (usesTheme(other)) for (const entry of literals(plain, depth + 1)) if (typeof entry.value === "number" && ![-1, 1, 2, 0.5].includes(entry.value)) push(entry.value, { factor: true });
      }
    } else if (ts.isCallExpression(node)) {
      if (ts.isPropertyAccessExpression(node.expression) && ts.isIdentifier(node.expression.expression)) {
        const [owner, method] = [node.expression.expression.text, node.expression.name.text];
        if (owner === "Math" && /^(max|min|round|floor|ceil)$/.test(method)) node.arguments.forEach((argument) => more(argument));
        else if (owner === "Platform" && method === "select") { const table = objectOf(node.arguments[0]); table?.properties.forEach((property) => { if (ts.isPropertyAssignment(property)) more(property.initializer); }); }
      }
    } else if (ts.isIdentifier(node)) {
      const binding = lookup(node);
      const init = binding?.constant ? followed(binding) : null;
      if (init && !themePath(node) && !isFunction(strip(init))) literals(init, depth + 1, inSum, via ?? node, out);
    } else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      if (themePath(node)) return out;
      const table = objectOf(node.expression);
      const key = ts.isPropertyAccessExpression(node) ? node.name.text : ts.isStringLiteralLike(strip(node.argumentExpression)) ? strip(node.argumentExpression).text : null;
      if (table && key !== null) { const value = propertyOf(table, key); if (value) literals(value, depth + 1, inSum, via ?? node, out); }
      else if (table) table.properties.forEach((property) => { if (ts.isPropertyAssignment(property)) literals(property.initializer, depth + 1, inSum, via ?? node, out); });
    }
    return out;
  };
  const usesTheme = (node) => {
    let found = false;
    const visit = (child) => {
      if (found) return;
      if (ts.isExpression(child) && themePath(child)) { found = true; return; }
      ts.forEachChild(child, visit);
    };
    visit(node);
    return found;
  };
  const numbers = (node) => literals(node).filter((entry) => typeof entry.value === "number" && entry.value !== 0);
  const isNegative = (input) => {
    const node = strip(input);
    if (!node) return false;
    if (ts.isPrefixUnaryExpression(node) && node.operator === K.MinusToken) return !(ts.isNumericLiteral(node.operand) && Number(node.operand.text) === 0);
    if (ts.isConditionalExpression(node)) return isNegative(node.whenTrue) || isNegative(node.whenFalse);
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === K.AsteriskToken) return isNegative(node.left) !== isNegative(node.right);
    return numbers(node).some((entry) => entry.value < 0 && !entry.inSum);
  };

  /* Values. */
  const colorOf = (value, namedToo = true) => {
    if (typeof value !== "string") return null;
    const text = value.trim();
    if (HEX_COLOR.test(text)) return text;
    if (COLOR_FUNCTION.test(text)) return `${COLOR_FUNCTION.exec(text)[1]}()`;
    if (/gradient\(/i.test(text)) return "a gradient";
    return namedToo && NAMED_COLORS.has(text.toLowerCase()) ? text : null;
  };
  const reportedColors = new Set();
  const checkColor = (label, expression, rule = "VDN001") => {
    let hit = false;
    for (const entry of literals(expression)) {
      const color = colorOf(entry.value);
      if (!color) continue;
      hit = true;
      report(rule, `${label} uses the raw color ${color}.`, entry.node);
    }
    if (hit) markColors(expression);
    return hit;
  };
  const markColors = (node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) reportedColors.add(node);
    else if (ts.isIdentifier(node)) { const init = lookup(node)?.init; if (init && !reportedColors.has(node)) { reportedColors.add(node); markColors(init); } }
    ts.forEachChild(node, markColors);
  };
  const closest = (value, table, print) => {
    if (!table) return "";
    const pixels = Math.abs(value);
    const entries = Object.entries(table).filter(([, size]) => typeof size === "number");
    const exact = entries.find(([, size]) => size === pixels);
    if (exact) return ` ${pixels} is ${print(exact[0])}.`;
    const near = entries.sort((a, b) => Math.abs(a[1] - pixels) - Math.abs(b[1] - pixels)).slice(0, 2);
    return near.length ? ` ${pixels} is not on the scale; the nearest steps are ${near.map(([name, size]) => `${print(name)} = ${size}`).join(" and ")}.` : "";
  };
  const spaceHint = (value) => closest(value, inventory?.data.space, (name) => `theme.space[${name === "px" ? '"px"' : name}]`);
  const sizeHint = (value) => { const exact = Object.entries(inventory?.data.touchSizes ?? {}).find(([, size]) => size === value); return exact ? ` ${value} is theme.size${/^\d/.test(exact[0]) ? `["${exact[0]}"]` : `.${exact[0]}`} on touch.` : ""; };
  const typeHint = (value) => closest(value, inventory?.data.fontSizes, (name) => `theme.fontSize${/^\d/.test(name) ? `["${name}"]` : `.${name}`}`);
  const isLength = (value) => typeof value === "string" && /^-?[\d.]+(px|rem|em|pt)$/i.test(value.trim()) && Number.parseFloat(value) !== 0;

  const scanned = new Set();
  const scanStyle = ({ object, animated }) => {
    if (scanned.has(object)) return;
    scanned.add(object);
    for (const property of object.properties) {
      const named = ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property);
      if (!named || !(ts.isIdentifier(property.name) || ts.isStringLiteralLike(property.name))) continue;
      const name = property.name.text;
      const value = ts.isPropertyAssignment(property) ? property.initializer : property.name;
      checkProperty(name, value, property, animated);
    }
  };
  const raw = (rule, name, value, hint = () => "", allowed = () => false) => {
    const seen = new Set();
    for (const entry of literals(value)) {
      const number = typeof entry.value === "number" ? entry.value : isLength(entry.value) ? Number.parseFloat(entry.value) : 0;
      if (!number || seen.has(entry.node)) continue;
      if (entry.factor) { seen.add(entry.node); report(rule, `${name} scales a token by ${entry.value}, which is a raw value in disguise.`, entry.node); continue; }
      if (allowed(number) || (entry.inSum && Math.abs(number) <= 2)) continue;
      seen.add(entry.node);
      report(rule, `${name} uses the raw value ${entry.value}.${hint(number)}`, entry.node);
    }
  };
  const checkProperty = (name, value, property, animated) => {
    if (PHYSICAL_PROPERTY.test(name)) report("VDN020", `${name} is a physical left/right property.`, property);
    if (name === "textAlign") for (const entry of literals(value)) if (/^(left|right)$/.test(entry.value)) report("VDN020", `textAlign: ${entry.value} is a physical direction.`, entry.node);
    if (COLOR_PROPERTY.test(name)) checkColor(name, value);
    else if (SPACING_PROPERTY.test(name)) {
      raw("VDN002", name, value, spaceHint);
      if ((/^margin/.test(name) || INSET_PROPERTY.test(name)) && isNegative(value)) report("VDN022", `${name} is negative, which pulls this box over its neighbour.`, property);
    } else if (STROKE_PROPERTY.test(name)) raw("VDN002", name, value, () => " Only strokes of 1 and 2 may be literal.", (number) => number === 1 || number === 2);
    else if (SIZE_PROPERTY.test(name)) raw("VDN003", name, value, sizeHint);
    else if (RADIUS_PROPERTY.test(name)) raw("VDN004", name, value);
    else if (SHADOW_PROPERTY.test(name)) {
      const table = strip(value);
      const written = literals(value).some((entry) => (typeof entry.value === "number" && entry.value !== 0) || (typeof entry.value === "string" && (/[1-9]/.test(entry.value) || colorOf(entry.value))));
      const byHand = ts.isObjectLiteralExpression(table) || ts.isArrayLiteralExpression(table);
      if (written || byHand) { report("VDN005", `${name} is written by hand.`, property); markColors(value); }
    } else if (TYPE_PROPERTY.test(name)) {
      for (const entry of literals(value)) {
        if (entry.value === 0 || entry.value === "" || (entry.inSum && Math.abs(entry.value) <= 2)) continue;
        report("VDN006", entry.factor ? `${name} scales a token by ${entry.value}, which is a raw value in disguise.` : `${name} uses the raw value ${entry.value}.${name === "fontSize" && typeof entry.value === "number" ? typeHint(entry.value) : ""}`, entry.node);
      }
    } else if (name === "zIndex") {
      for (const entry of literals(value)) if (typeof entry.value === "number" && ![0, 1, -1].includes(entry.value)) report("VDN007", `zIndex: ${entry.value} is a raw layer number.`, entry.node);
    } else if (MOTION_PROPERTY.test(name)) {
      for (const entry of literals(value)) if (entry.value !== 0 && entry.value !== "0s") report("VDN008", `${name} is written by hand.`, entry.node);
    } else if (name === "position") {
      for (const entry of literals(value)) if (/^(absolute|fixed)$/.test(entry.value)) report("VDN021", `position: ${entry.value} takes this box out of the layout flow.`, property);
    } else if (/^(backdropFilter|WebkitBackdropFilter)$/.test(name)) report("VDN026", `${name} draws its own blur.`, property);
    else if (name === "transform" && !animated) {
      const list = strip(value);
      const moves = ts.isArrayLiteralExpression(list)
        ? list.elements.some((element) => { const object = strip(element); return ts.isObjectLiteralExpression(object) && object.properties.some((step) => ts.isPropertyAssignment(step) && /^(translate[XY]?|matrix)$/.test(step.name.text) && literals(step.initializer).some((entry) => entry.value !== 0)); })
        : literals(value).some((entry) => /translate|matrix/.test(String(entry.value)));
      if (moves) report("VDN022", "transform moves the box out of its layout slot.", property);
    }
  };

  /* Elements. */
  const elementName = (tag) => (ts.isIdentifier(tag) ? tag.text : ts.isPropertyAccessExpression(tag) ? tag.name.text : tag.getText(source));
  const originalName = (tag) => imported(tag)?.name ?? elementName(tag);
  const isRN = (tag) => imported(tag)?.module === "react-native";
  const isVirtari = (tag) => { const from = imported(tag); return Boolean(from && (/^@virtari-packages\/native-/.test(from.module) || /(^|\/)virtari\//.test(from.module))); };
  const attributes = (opening) => {
    const map = new Map();
    let spread = false;
    for (const attribute of opening.attributes.properties) {
      if (ts.isJsxSpreadAttribute(attribute)) spread = true;
      else {
        const init = attribute.initializer;
        map.set(attribute.name.getText(source), { node: attribute, value: init && ts.isJsxExpression(init) ? init.expression ?? null : init ?? true });
      }
    }
    return { map, spread };
  };
  const present = (map, names) => names.some((name) => {
    const entry = map.get(name);
    if (!entry) return false;
    return entry.value === true || entry.value === null ? false : !(ts.isStringLiteralLike(entry.value) && entry.value.text.trim() === "");
  });
  const isTrue = (entry) => Boolean(entry) && (entry.value === true || entry.value?.kind === K.TrueKeyword);
  const childrenOf = (opening) => (ts.isJsxOpeningElement(opening) ? opening.parent.children : []);
  const NAME_PROPS = ["accessibilityLabel", "aria-label", "accessibilityLabelledBy", "aria-labelledby", "label"];
  const TEXT_ELEMENT = /^(Text|Heading|BaseText|Label|CardTitle|CardDescription)$/;

  /** True when a child can only be an icon: `<Icon …/>` or `<IconPlus />`. */
  const onlyIcons = (children) => {
    let icons = 0;
    for (const child of children) {
      if (ts.isJsxText(child)) { if (child.text.trim()) return false; continue; }
      if (ts.isJsxExpression(child)) { if (!child.expression) continue; if (!ts.isJsxElement(strip(child.expression)) && !ts.isJsxSelfClosingElement(strip(child.expression))) return false; if (!onlyIcons([strip(child.expression)])) return false; icons += 1; continue; }
      const opening = ts.isJsxElement(child) ? child.openingElement : ts.isJsxSelfClosingElement(child) ? child : null;
      if (!opening || !/^Icon([A-Z]|$)/.test(originalName(opening.tagName))) return false;
      icons += 1;
    }
    return icons > 0 || children.length === 0 || children.every((child) => ts.isJsxText(child));
  };
  const insideField = (node) => {
    for (let parent = node.parent; parent && !isFunction(parent); parent = parent.parent) {
      if (ts.isJsxElement(parent) && parent.openingElement !== node) {
        const wrapper = parent.openingElement;
        // An app's own wrapper counts when it is given a label to show.
        if (FIELD_WRAPPERS.test(originalName(wrapper.tagName)) || (!isRN(wrapper.tagName) && present(attributes(wrapper).map, ["label"]))) return true;
      }
      if (ts.isJsxAttribute(parent)) return false;
    }
    return false;
  };
  const holdsText = (opening) => {
    if (TEXT_ELEMENT.test(originalName(opening.tagName))) return true;
    let found = false;
    const visit = (node) => {
      if (found) return;
      if (ts.isJsxText(node)) { if (node.text.trim()) found = true; return; }
      const inner = ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : null;
      if (inner) {
        const name = originalName(inner.tagName);
        if (SCROLLERS.test(name)) return;
        if (TEXT_ELEMENT.test(name)) { found = true; return; }
        if (ts.isJsxElement(node)) node.children.forEach(visit);
        return;
      }
      ts.forEachChild(node, visit);
    };
    childrenOf(opening).forEach(visit);
    return found;
  };

  const checkElement = (opening) => {
    const tag = opening.tagName;
    const name = originalName(tag);
    const { map, spread } = attributes(opening);
    const from = imported(tag);
    const animatedRaw = from?.owner === "Animated" && rawElement(name);
    if ((from && (from.module === "react-native" || from.module === "react-native-gesture-handler") && rawElement(name)) || animatedRaw) report("VDN030", `Raw <${tag.getText(source)}> from ${from.module}; use ${rawElement(name)}.`, opening);
    else if (isRN(tag) || name === "Text" || name === "Heading" || name === "Surface") {
      const role = map.get("accessibilityRole") ?? map.get("role");
      const press = map.get("onPress") ?? map.get("onTouchEnd") ?? map.get("onTouchStart") ?? map.get("onStartShouldSetResponder");
      if (press && !role && !/^(ScrollView|Image)$/.test(name)) report("VDN030", `Press handler on <${name}>; use Button (variant="link" inside text) so it has a role, feedback and a 44 point target.`, press.node);
      if (isRN(tag) && role && role.value !== true && role.value && ts.isStringLiteralLike(role.value) && /^(button|link|checkbox|switch|tab|menuitem|radio|slider|adjustable|combobox)$/.test(role.value.text)) report("VDN030", `role ${role.value.text} on a <${name}>; use the Virtari component, which already has the role, states and target size.`, role.node);
    }

    const colorData = /^Color(Picker|Fill)$/.test(name); // Its colors are content, not styling.
    for (const [prop, { node, value }] of map) {
      if (value === true || value === null) continue;
      if (colorData) markColors(value);
      if (STYLE_PROP.test(prop) && !(ts.isStringLiteralLike(strip(value)))) styleObjects(value).forEach(scanStyle);
      else if (COLOR_PROP.test(prop)) checkColor(prop, value);
      else if (/^(gap|padding|paddingInline|paddingBlock|rowGap|columnGap|gutter)$/.test(prop) && !isRN(tag)) raw("VDN002", prop, value, spaceHint);
      else if (prop === "radius" && !/^(RadialGradient|Circle)$/.test(name)) raw("VDN004", prop, value);
      else if (prop === "size" && (isVirtari(tag) || /^Icon/.test(name))) raw("VDN003", prop, value);
      else if (prop === "allowFontScaling" && value.kind === K.FalseKeyword) report("VDN033", "allowFontScaling={false} ignores the person's text size.", node);
      else if (prop === "maxFontSizeMultiplier") { for (const entry of literals(value)) if (typeof entry.value === "number" && entry.value > 0 && entry.value < 2) report("VDN033", `maxFontSizeMultiplier={${entry.value}} caps text below twice its size.`, node); }
      else if (prop === "colors" && /^(VirtariProvider|ThemeScope)$/.test(name)) checkBrand(value);
    }

    const surfaceStyle = map.get("surfaceStyle");
    if (surfaceStyle && name === "ThemeScope" && opening.parent && ts.isJsxElement(opening.parent)) {
      const elements = opening.parent.children.filter((child) => ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child));
      const only = elements.length === 1 ? originalName((ts.isJsxElement(elements[0]) ? elements[0].openingElement : elements[0]).tagName) : null;
      if (only && /^(Card\w*|\w*Input|\w*Field|Textarea|Select\w*|Button\w*|Badge|Chip|Alert|Table\w*|DataTable|Checkbox\w*|Switch|Toggle|Surface)$/.test(only)) report("VDN025", `surfaceStyle is set for a single <${only}>; a mode belongs to the app or a large region.`, surfaceStyle.node);
    }

    if (!SCROLLERS.test(name) && !/^(Image|ImageBackground|Svg|Skeleton)$/.test(name) && map.has("style") && map.get("style").value && map.get("style").value !== true) {
      for (const { object, animated } of styleObjects(map.get("style").value)) {
        if (animated) continue;
        const height = object.properties.find((property) => ts.isPropertyAssignment(property) && property.name.text === "height");
        if (!height) continue;
        const value = strip(height.initializer);
        const fixed = (themePath(value)?.length ?? 0) > 1 || literals(value).some((entry) => (typeof entry.value === "number" && entry.value !== 0) || isLength(entry.value));
        if (fixed && holdsText(opening)) report("VDN034", `<${elementName(tag)}> holds text and has a fixed height.`, height);
      }
    }

    if (!spread && !(isRN(tag) && rawElement(name))) {
      const named = present(map, NAME_PROPS);
      // `<Command.Input>` is a part that its parent names.
      const part = ts.isPropertyAccessExpression(tag);
      if (FIELD_CONTROLS.test(name) && !part && !named && !insideField(opening)) {
        const worded = /^(Checkbox|Switch|RadioGroup)$/.test(name) && childrenOf(opening).some((child) => (ts.isJsxText(child) ? child.text.trim() : name !== "RadioGroup"));
        if (!worded) report("VDN032", `<${name}> has no accessible name (no Field around it and no accessibilityLabel).`, opening);
      }
      if (/^(Button|Toggle|Pressable|IconButton|ToggleGroupItem|BreadcrumbLink)$/.test(name) && !named && !isTrue(map.get("asChild"))) {
        const children = childrenOf(opening);
        const flagged = isTrue(map.get("iconOnly"));
        const passed = map.has("children");
        if (!passed && (flagged || onlyIcons(children))) {
          const empty = !children.some((child) => !ts.isJsxText(child) || child.text.trim()) && !map.has("leftSection") && !map.has("rightSection");
          report("VDN032", `${empty ? "Empty" : "Icon-only"} <${name}> has no accessibilityLabel.`, opening);
        }
      }
    }

    if ((isRN(tag) && /^(View|ScrollView|KeyboardAvoidingView|ImageBackground)$/.test(name)) || /^(SafeAreaView|Surface)$/.test(name) || (from?.owner === "Animated" && /^(View|ScrollView)$/.test(name))) {
      for (const child of childrenOf(opening)) {
        if (ts.isJsxText(child) && child.text.trim()) report("VDN036", `The words "${child.text.trim().slice(0, 40)}" sit directly in <${elementName(tag)}>.`, { getStart: () => child.pos + child.text.search(/\S/) });
        else if (ts.isJsxExpression(child) && child.expression && (ts.isStringLiteralLike(child.expression) ? child.expression.text.trim() : ts.isTemplateExpression(child.expression))) report("VDN036", `A string sits directly in <${elementName(tag)}>.`, child);
      }
    }
  };

  /** Role overrides are the supported way to rebrand, so raw colors are right here and only the names are checked. */
  const checkBrand = (value) => {
    const object = objectOf(value);
    if (!object) return;
    for (const property of object.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const role = property.name.text;
      // One map for every scheme, or one map per scheme.
      if (inventory?.data.colors?.[role]) { checkBrand(property.initializer); continue; }
      markColors(property.initializer);
      if (inventory?.groups.color && !inventory.groups.color.includes(role)) report("VDN010", `colors.${role} is not a color role.${hint(role, "color", "")}`, property);
    }
  };
  const isBrandObject = (node) => {
    const object = node.parent && ts.isPropertyAssignment(node.parent) && ts.isObjectLiteralExpression(node.parent.parent) ? node.parent.parent : null;
    return Boolean(object && inventory?.groups.color && object.properties.every((property) => ts.isPropertyAssignment(property) && inventory.groups.color.includes(property.name.text)));
  };

  /* Theme names. */
  const spell = (group, name, prefix = "theme.") => `${prefix}${prefix ? `${group}` : ""}${/^[A-Za-z_]\w*$/.test(name) ? `${prefix ? "." : ""}${name}` : /^\d+(\.\d+)?$/.test(name) ? `[${name}]` : `["${name}"]`}`;
  const hint = (name, group, prefix) => {
    const names = inventory.groups[group];
    if (!names) return "";
    const picks = /^\d/.test(name) && names.every((entry) => /^[\d.]+$|^px$/.test(entry)) ? names.filter((entry) => entry !== "px").sort((a, b) => Math.abs(a - name) - Math.abs(b - name)).slice(0, 3) : nearest(name, names);
    return ` Closest real names: ${picks.map((entry) => spell(group, entry, prefix)).join(", ")}.`;
  };
  const checkPath = (steps, node) => {
    if (!inventory || !steps?.length) return;
    const [group, name] = steps;
    if (steps.length === 1) {
      if (group === "palette") report("VDN015", "theme.palette holds raw ramp steps.", node);
      else if (group !== null && inventory.keys.length && !inventory.keys.includes(group)) {
        const owner = Object.entries(inventory.groups).find(([, names]) => names.includes(group));
        report("VDN010", `theme.${group} does not exist.${owner ? ` Did you mean ${spell(owner[0], group)}?` : ` Closest real names: ${nearest(group, inventory.keys).map((entry) => `theme.${entry}`).join(", ")}.`}`, node);
      }
    } else if (steps.length === 2 && name !== null && inventory.groups[group]) {
      if (!inventory.groups[group].includes(name)) {
        if (group === "color" && /^[a-zA-Z]+\d{1,4}$/.test(name)) report("VDN015", `theme.color.${name} is a numbered ramp step, and not one that exists.`, node);
        else report("VDN010", `${spell(group, name)} is not a Virtari token.${hint(name, group)}`, node);
      } else if (group === "color" && /\d$/.test(name) && !/^chart\d$/.test(name)) report("VDN015", `theme.color.${name} is a raw ramp step.`, node);
    }
  };
  const checkTypeCall = (node) => {
    const [size, weight, leading] = node.arguments;
    for (const entry of size ? literals(size) : []) {
      if (typeof entry.value === "number") report("VDN006", `theme.type() is given the raw size ${entry.value}.${typeHint(entry.value)}`, entry.node);
      else if (inventory?.groups.fontSize && !inventory.groups.fontSize.includes(entry.value)) report("VDN010", `"${entry.value}" is not a text size.${hint(entry.value, "fontSize")}`, entry.node);
    }
    for (const entry of weight ? literals(weight) : []) if (inventory?.groups.fontWeight && !inventory.groups.fontWeight.includes(String(entry.value))) report("VDN010", `"${entry.value}" is not a font weight.${hint(String(entry.value), "fontWeight")}`, entry.node);
    for (const entry of leading ? literals(leading) : []) {
      if (typeof entry.value === "number") report("VDN006", `theme.type() is given the raw line height ${entry.value}.`, entry.node);
      else if (inventory?.groups.leading && !inventory.groups.leading.includes(entry.value)) report("VDN010", `"${entry.value}" is not a line height.${hint(entry.value, "leading")}`, entry.node);
    }
  };

  /* Motion. */
  const rootIdentifier = (node) => {
    let current = node;
    while (ts.isPropertyAccessExpression(current) || ts.isCallExpression(current)) current = current.expression;
    return ts.isIdentifier(current) ? current : null;
  };
  const checkCall = (node) => {
    const callee = node.expression;
    const from = imported(callee);
    const reanimated = from?.module === "react-native-reanimated";
    if (reanimated && /^with(Timing|Spring|Decay)$/.test(from.name)) {
      const config = node.arguments[1];
      if (!config) { if (from.name !== "withDecay") report("VDN008", `${from.name}() without a config uses the library's own motion.`, node); }
      else {
        const object = objectOf(config);
        const written = object?.properties.filter((property) => ts.isPropertyAssignment(property) && /^(duration|easing|stiffness|damping|mass|dampingRatio|velocity|clamp|deceleration)$/.test(property.name.text) && (literals(property.initializer).some((entry) => typeof entry.value === "number" && entry.value !== 0) || /\bEasing\b/.test(property.initializer.getText(source))));
        if (written?.length) report("VDN008", `${from.name}() is given its own ${written.map((property) => property.name.text).join(", ")}.`, node);
      }
    } else if (reanimated && from.name === "withDelay") { if (numbers(node.arguments[0]).length) report("VDN008", `withDelay() uses the raw delay ${numbers(node.arguments[0])[0].value}.`, node); }
    else if (reanimated && from.name === "withRepeat") { if (literals(node.arguments[1]).some((entry) => entry.value === -1)) report("VDN008", "withRepeat(…, -1) never stops.", node); }
    else if (/^(fadeTo|springTo)$/.test(from?.name ?? "") && isVirtariModule(from.module)) {
      if (from.name === "fadeTo") for (const entry of node.arguments[1] ? literals(node.arguments[1]) : []) {
        if (typeof entry.value === "number" && entry.value !== 0) report("VDN008", `fadeTo() uses the raw duration ${entry.value}.${closest(entry.value, inventory?.data.durations, (name) => `"${name}"`)}`, entry.node);
        else if (typeof entry.value === "string" && inventory?.groups.duration && !inventory.groups.duration.includes(entry.value)) report("VDN010", `"${entry.value}" is not a duration.${hint(entry.value, "duration")}`, entry.node);
      }
      else for (const entry of node.arguments[1] ? literals(node.arguments[1]) : []) if (typeof entry.value === "string" && inventory?.springs.length && !inventory.springs.includes(entry.value)) report("VDN010", `"${entry.value}" is not a spring. The springs are ${inventory.springs.join(", ")}.`, entry.node);
    } else if (ts.isPropertyAccessExpression(callee)) {
      const method = callee.name.text;
      const root = rootIdentifier(callee);
      const origin = root && imported(root);
      if (origin?.module === "react-native" && origin.name === "Animated" && /^(timing|spring|decay|loop)$/.test(method)) report("VDN008", `Animated.${method}() from react-native; Virtari motion runs on Reanimated through springTo and fadeTo.`, node);
      else if (origin?.module === "react-native" && origin.name === "LayoutAnimation") report("VDN008", "LayoutAnimation uses its own timing and ignores the reduced motion setting.", node);
      else if (origin?.module === "react-native" && origin.name === "Alert") report("VDN030", `Alert.${method}() from react-native; use ${RAW_ELEMENTS.Alert}.`, node);
      else if (origin?.module === "react-native-reanimated" && /^(duration|delay|damping|stiffness|mass|springify|easing)$/.test(method) && (method === "springify" || method === "easing" || numbers(node.arguments[0]).length)) report("VDN008", `.${method}() writes motion by hand.`, { getStart: () => callee.name.getStart(source) });
      else if (method === "type" && themePath(callee.expression)?.length === 0) checkTypeCall(node);
      if (method === "createAnimatedComponent" && node.arguments[0]) { const base = imported(node.arguments[0]); if (base?.module === "react-native" && rawElement(base.name)) report("VDN030", `createAnimatedComponent(${base.name}) wraps a raw React Native control; use ${rawElement(base.name)}.`, node); }
    } else if (from?.module === "react-native" && /^(PlatformColor|DynamicColorIOS)$/.test(from.name)) { report("VDN001", `${from.name}() bypasses the theme.`, node); markColors(node); }
    if (isCallTo(node, "createBrand")) node.arguments.forEach(markColors); // The seed of a brand is a raw color by nature.
    if (isStyleSheet(callee, "create") || isCallTo(node, "createStyles")) {
      const table = objectOf(node);
      table?.properties.forEach((property) => { if (ts.isPropertyAssignment(property)) styleObjects(property.initializer).forEach(scanStyle); });
    } else if (isCallTo(node, "useAnimatedStyle")) styleObjects(node).forEach(scanStyle);
  };
  const isVirtariModule = (module) => /^@virtari-packages\/native-/.test(module) || /(^|\/)(virtari|native-utils|lib\/utils)(\/|$)/.test(module);

  const windowWidth = (input, depth = 0) => {
    const node = strip(input);
    if (!node || depth > 5) return false;
    if (ts.isIdentifier(node)) {
      const binding = lookup(node);
      if (binding?.kind !== "variable" || !binding.init) return false;
      const init = strip(binding.init);
      return binding.path.length === 1 && binding.path[0] === "width" ? isWindow(init) : binding.path.length === 0 && windowWidth(init, depth + 1);
    }
    return ts.isPropertyAccessExpression(node) && node.name.text === "width" && isWindow(strip(node.expression));
  };
  const isWindow = (node) => (ts.isCallExpression(node) && (isCallTo(node, "useWindowDimensions") || (ts.isPropertyAccessExpression(node.expression) && node.expression.expression.getText(source) === "Dimensions"))) || (ts.isIdentifier(node) && lookup(node)?.kind === "variable" && Boolean(lookup(node).init) && lookup(node).path.length === 0 && ts.isCallExpression(strip(lookup(node).init)) && isWindow(strip(lookup(node).init)));

  const visit = (node) => {
    if (ts.isImportDeclaration(node)) {
      const module = node.moduleSpecifier.text;
      const typeOnly = Boolean(node.importClause?.isTypeOnly);
      if (/^@virtari-packages\//.test(module) && context.sourceOwned) report("VDN031", `${module} is imported in a source-owned project.`, node);
      if (module === "@tabler/icons-react-native" && !typeOnly) report("VDN035", "The whole icon index is imported.", node);
      if (GLASS_MODULES.test(module) && !typeOnly) report("VDN026", `${module} is imported to draw glass by hand.`, node);
      return;
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) checkElement(node);
    else if (ts.isCallExpression(node)) checkCall(node);
    else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      if (isStyleSheet(node, "absoluteFill") || isStyleSheet(node, "absoluteFillObject")) report("VDN021", `StyleSheet.${node.name.text} takes this box out of the layout flow.`, node);
      else checkPath(themePath(node), ts.isPropertyAccessExpression(node) ? { getStart: () => node.name.getStart(source) } : node.argumentExpression);
    } else if (ts.isBindingElement(node) && ts.isIdentifier(node.name)) {
      const binding = lookup(node.name);
      if (binding?.element === node) checkPath(bindingPath(binding), node);
    } else if (ts.isBinaryExpression(node) && [K.LessThanToken, K.GreaterThanToken, K.LessThanEqualsToken, K.GreaterThanEqualsToken].includes(node.operatorToken.kind)) {
      for (const [side, other] of [[node.left, node.right], [node.right, node.left]]) {
        if (!windowWidth(side)) continue;
        const [entry] = numbers(other);
        if (entry) report("VDN014", `The window width is compared with ${entry.value}.${closest(entry.value, inventory?.data.breakpoints, (name) => `theme.breakpoint${/^\d/.test(name) ? `["${name}"]` : `.${name}`}`)}`, node);
      }
    } else if (ts.isVariableDeclaration(node) && node.type && /\b(View|Text|Image)Style\b/.test(node.type.getText(source)) && node.initializer) {
      const table = strip(node.initializer);
      if (/Record</.test(node.type.getText(source)) && ts.isObjectLiteralExpression(table)) table.properties.forEach((property) => { if (ts.isPropertyAssignment(property)) styleObjects(property.initializer).forEach(scanStyle); });
      else styleObjects(table).forEach(scanStyle);
    } else if (isFunction(node) && node.type && /\b(View|Text|Image)Style\b/.test(node.type.getText(source))) returned(node).forEach((value) => styleObjects(value).forEach(scanStyle));
    ts.forEachChild(node, visit);
  };
  visit(source);

  // Whatever is left: a hex or rgb() string anywhere else in the code.
  const leftovers = (node) => {
    if (ts.isStringLiteralLike(node) && !reportedColors.has(node) && !(ts.isImportDeclaration(node.parent)) && (/^#(?:[0-9a-f]{8}|[0-9a-f]{6})$/i.test(node.text.trim()) || /^(rgba?|hsla?|oklch|oklab|hwb)\s*\([\d\s.,%/deg]+\)$/i.test(node.text.trim())) && !isBrandObject(node)) report("VDN001", `The raw color ${node.text.trim()} is written in code.`, node);
    ts.forEachChild(node, leftovers);
  };
  leftovers(source);
  return strings;
}

/* ── Exceptions ──────────────────────────────────────────────────────────── */

function collectAllowances(text, starts, strings) {
  const allowances = new Map();
  const problems = [];
  for (const match of text.matchAll(/(\/\*|\/\/)[ \t]*virtari-allow\b([^\n]*)/g)) {
    if (strings.some(([from, to]) => match.index >= from && match.index < to)) continue;
    const { line, column } = locate(starts, match.index);
    const parsed = /^\s+(VDN\d{3})\s*:\s*(.+?)\s*$/.exec(match[2].split("*/")[0]);
    const words = parsed ? parsed[2].split(/\s+/).filter((word) => /\p{L}{2,}/u.test(word)).length : 0;
    if (!parsed || !RULES[parsed[1]] || parsed[1] === "VDN090" || words < 3) {
      problems.push({ offset: starts[line - 1] + column - 1, message: "virtari-allow needs exactly one rule ID and a reason of at least three words, on one line." });
      continue;
    }
    // A comment on its own line covers the next line; a trailing comment covers its own.
    const target = /^\s*\{?\s*$/.test(text.slice(starts[line - 1], match.index)) ? line + 1 : line;
    if (!allowances.has(target)) allowances.set(target, []);
    allowances.get(target).push({ rule: parsed[1], reason: parsed[2], line, used: false });
  }
  return { allowances, problems };
}

function lineStarts(text) {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) if (text.charCodeAt(index) === 10) starts.push(index + 1);
  return starts;
}

function locate(starts, offset) {
  let low = 0, high = starts.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (starts[middle] <= offset) low = middle;
    else high = middle - 1;
  }
  return { line: low + 1, column: offset - starts[low] + 1 };
}

/* ── Project ─────────────────────────────────────────────────────────────── */

function readJsonIfPresent(file) {
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; }
}

function isInside(child, parent) {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

/** One file's text against every rule. `context` is what runCheck builds: the theme inventory and whether the project owns its Virtari source. */
export function checkText(ts, { absolute, file, text }, context, allow = true) {
  const findings = [], allowed = [];
  const starts = lineStarts(text);
  const found = new Map();
  const strings = checkSource(ts, { absolute, extension: path.extname(absolute), text }, context, (rule, message, offset) => {
    const position = locate(starts, Math.max(0, offset));
    const key = `${rule}:${position.line}:${position.column}:${message}`;
    if (!found.has(key)) found.set(key, { file, ...position, rule, name: RULES[rule].name, message, fix: RULES[rule].fix });
  });
  const { allowances, problems } = collectAllowances(text, starts, strings);
  const own = (offset, message) => findings.push({ file, ...locate(starts, offset), rule: "VDN090", name: RULES.VDN090.name, message, fix: RULES.VDN090.fix });
  for (const record of [...found.values()].sort((a, b) => a.line - b.line || a.column - b.column)) {
    const allowance = allow ? (allowances.get(record.line) ?? []).find((entry) => entry.rule === record.rule && !entry.used) : null;
    if (allowance) { allowance.used = true; allowed.push({ ...record, reason: allowance.reason }); }
    else findings.push(record);
  }
  for (const problem of problems) own(problem.offset, problem.message);
  if (allow) for (const entries of allowances.values()) for (const entry of entries) if (!entry.used) own(starts[entry.line - 1], `This virtari-allow ${entry.rule} comment matches no ${entry.rule} finding on the line it covers. It must be a one-line comment directly above that line; otherwise remove it.`);
  return { findings, allowed };
}

/**
 * Files already in memory, for tools such as an MCP server. Reads nothing but the
 * theme names: from `inventory`, or from native-tokens next to this script.
 */
export function checkSources({ files, ts, allow = true, inventory = readInventory(ts, path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../packages/native-tokens/src")) }) {
  const context = { inventory, sourceOwned: false }, findings = [], allowed = [];
  for (const { path: file, text } of files) {
    const result = checkText(ts, { absolute: file, file, text }, context, allow);
    findings.push(...result.findings);
    allowed.push(...result.allowed);
  }
  return { ok: findings.length === 0, files: files.length, findings, allowed, notices: inventory ? [] : ["No theme was found, so theme names could not be checked."] };
}

export function runCheck({ cwd = process.cwd(), paths = [], inventory: given = [], ignore = [], allow = true } = {}) {
  const root = path.resolve(cwd);
  const ts = loadTypeScript(root);
  const config = readJsonIfPresent(path.join(root, "virtari.json"));
  const target = config?.target ? path.resolve(root, config.target) : null;
  const notices = [];
  const inventory = findInventory(ts, root, target, given);
  if (!inventory) notices.push("No installed Virtari theme was found (virtari.json target or node_modules/@virtari-packages/native-tokens), so theme names could not be checked. Pass --inventory <directory>.");

  const ignored = [...ignore.map((entry) => path.resolve(root, entry)), ...(target ? [target] : [])];
  const files = [];
  const add = (absolute, explicit = false) => {
    const extension = path.extname(absolute);
    const reason = !EXTENSIONS.has(extension) ? "is not a file type the check reads"
      : /\.d\.[cm]?ts$|\.config\.[cm]?[jt]s$|\.(test|spec)\.[cm]?[jt]sx?$/.test(absolute) || path.basename(absolute) === "virtari-native-check.mjs" ? "is a declaration, config or test file"
      : ignored.some((entry) => isInside(absolute, entry)) ? "is ignored or part of the installed Virtari source" : null;
    if (reason) { if (explicit) notices.push(`${toPosix(path.relative(root, absolute))} was not checked: it ${reason}.`); }
    else files.push(absolute);
  };
  const walk = (directory, top) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) { if (!SKIP_DIRECTORIES.has(entry.name) && !(top && ROOT_SKIP_DIRECTORIES.has(entry.name))) walk(absolute, false); }
      else if (entry.isFile()) add(absolute);
    }
  };
  for (const entry of paths.length ? paths : ["."]) {
    const absolute = path.resolve(root, entry);
    if (!existsSync(absolute)) fail(`Path not found: ${entry}`);
    if (statSync(absolute).isDirectory()) walk(absolute, absolute === root);
    else add(absolute, true);
  }
  files.sort();
  if (!files.length) notices.push("No files were checked. Pass the directory that holds the application code.");

  const context = { inventory, sourceOwned: Boolean(config?.target) };
  const findings = [], allowed = [];
  for (const absolute of files) {
    const result = checkText(ts, { absolute, file: toPosix(path.relative(root, absolute)), text: readFileSync(absolute, "utf8") }, context, allow);
    findings.push(...result.findings);
    allowed.push(...result.allowed);
  }
  findings.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) || a.line - b.line || a.column - b.column || (a.rule < b.rule ? -1 : 1));
  return { ok: findings.length === 0, files: files.length, findings, allowed, notices, inventory: { tokens: Object.values(inventory?.groups ?? {}).reduce((sum, names) => sum + names.length, 0) } };
}

const HELP = `Virtari Native design-rule check

Usage:
  node scripts/virtari-native-check.mjs [path...] [--cwd <dir>] [--inventory <dir>]... [--ignore <path>]... [--no-allow] [--json] [--rules]

Reads application TypeScript and JSX for values and patterns that break the
Virtari Native design rules (design-rules.md). The installed Virtari theme is
the inventory of valid names and is not itself scanned. Exits 1 when any
finding remains.

  --inventory <dir>  Read theme names from this native-tokens source instead of
                     the virtari.json target or node_modules/@virtari-packages.
  --ignore <path>    Skip a file or directory. Repeatable.
  --no-allow         Ignore virtari-allow comments (for audits).
  --rules            Print every rule ID with its fix and exit.
  --json             Machine-readable output.

Exception syntax, on the same line or the line above:
  // virtari-allow VDN021: chart cursor follows the finger inside the canvas
One comment, one rule ID, one finding, and a reason of at least three words.`;

export function runCli(argv) {
  const options = { cwd: process.cwd(), paths: [], inventory: [], ignore: [], allow: true, json: false };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--cwd" || argument === "--inventory" || argument === "--ignore") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) fail(`${argument} requires a value.`);
      if (argument === "--cwd") options.cwd = value;
      else options[argument.slice(2)].push(value);
      index += 1;
    } else if (argument === "--no-allow") options.allow = false;
    else if (argument === "--json") options.json = true;
    else if (argument === "--help" || argument === "-h") return console.log(HELP);
    else if (argument === "--rules") {
      for (const [id, rule] of Object.entries(RULES)) console.log(`${id}  ${rule.name}\n        ${rule.fix}`);
      return undefined;
    } else if (argument.startsWith("--")) fail(`Unknown option: ${argument}`);
    else options.paths.push(argument);
  }
  const result = runCheck(options);
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const notice of result.notices) console.log(`note   ${notice}`);
    let previous = null;
    for (const finding of result.findings) {
      if (finding.file !== previous) console.log(`\n${finding.file}`);
      previous = finding.file;
      console.log(`  ${finding.line}:${finding.column}  ${finding.rule} ${finding.name}  ${finding.message}`);
    }
    const used = [...new Set(result.findings.map((finding) => finding.rule))].sort();
    if (used.length) {
      console.log("\nHow to fix:");
      for (const rule of used) console.log(`  ${rule}  ${RULES[rule].fix}`);
    }
    for (const entry of result.allowed) console.log(`allowed  ${entry.file}:${entry.line}  ${entry.rule}  ${entry.reason}`);
    console.log(`\n${result.ok ? "Virtari check passed" : `Virtari check failed: ${result.findings.length} finding${result.findings.length === 1 ? "" : "s"}`} in ${result.files} files (${result.allowed.length} allowed exception${result.allowed.length === 1 ? "" : "s"}; inventory: ${result.inventory.tokens} tokens).`);
  }
  if (!result.ok) process.exitCode = 1;
  return undefined;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.isUserError ? error.message : error.stack ?? error.message);
    process.exitCode = 1;
  }
}

```