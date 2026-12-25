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
| Crash, not found, no access, offline, maintenance | `ErrorPage`, by "Error pages" below. Not an `EmptyState` at the top of an empty screen. |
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
| Icon that stands alone, outside a control | `Icon size`: xs 12, sm 16, md 20 (default), lg 24, xl 32 |
| Icon beside text, in a control, a field or a heading | nothing. The component sets it; see "Icons beside text" |
| Page content width on tablets | `Container width`, or `theme.layout.containerWidthSm` (640) and up |
| Popover, menu, dialog width | `theme.layout.surfaceWidthXs` (320) and up; the component sets it |

`density="compact"` on the provider switches to the web pointer ramp (`md` 36) and a 24 point target. It is for tablets used with a trackpad, never for phones.

### Icons beside text

**Never give an icon beside text a size.** The text decides it, and the component that holds the text sets it. Write `<Button leftSection={<Icon icon={IconPlus} />}>Create</Button>` or `<Heading leftSection={<Icon icon={IconUsers} />}>Team</Heading>`, with no `size` and no style on the icon. The component ignores a `size` there. Use `Icon`, not the bare glyph: only `Icon` hears how large and in which color to draw.

There is one icon size for each text size, the same as on the web:

| Text | Icon | `Button`, `Tabs` | `Heading` | `Text` |
| --- | --- | --- | --- | --- |
| 12 | 16 | `2xs`, `xs` |  | `1` |
| 14 | 20 | `sm`, `md` | `1` | `2` |
| 16 | 22 | `lg`, `xl` | `2` | `3` |
| 18 | 24 | `2xl` | `3` | `4` |
| 20 | 28 | `3xl` | `4` | `5` |
| 24 | 32 |  | `5` | `6` |
| 30 | 36 |  | `6` | `7` |
| 36 | 44 |  | `7` | `8` |
| 48 | 56 |  | `8` | `9` |
| 60 | 68 |  | `9` |  |

- The table holds in every component that has an icon and a text: button, toggle, chip, input, menu rows, select options, alert, toast, breadcrumb, tree and step. Find the row by the text size. Text in a field is at least 16 on touch, so its icon is at least 22. An icon-only button has the icon of a button of the same size with text.
- An icon and a heading or a line of text are one component: `leftSection` or `rightSection` of `Heading`, `Text` and `CardTitle`. Do not build a row for them. The icon stays on the first line when the text wraps.
- A `Badge` and a `Kbd` are quieter: 12, 14, 14 and 16 for a badge in `xs`, `sm`, `md` and `lg`, and 14 in a key. `Nav` has 16, 20 and 24, so that an icon stays in place when a sidebar becomes a rail. Marks that belong to a component, such as a chevron or a check, are smaller too.
- If an icon looks too small, the text or the control is too small: choose a larger `size` there, not on the icon.
- Only an icon that stands alone has a size: above the title of an empty state, in a feature tile, in a picture.
- For a component of your own, publish `iconSize: ICON_BESIDE.sm` (the step of its text) and `ownsIcons: true` in `ContentStyleContext`, all from `@virtari-packages/native-core`.

### Shape

| Thing | Name | Default mode |
| --- | --- | --- |
| Text field, select | `theme.radius.input` | 12 |
| Text area, vertical group of fields | `theme.radius.control` | 12 |
| Button, toggle, tab | `theme.radius.button` | 20 |
| Card, panel, content group | `theme.radius.card` | 20 |
| Dialog, drawer, sheet | `theme.radius.dialog` | 28 |
| Badge, chip, avatar | `theme.radius.badge`, `theme.radius.full` | full |
| Checkbox, tooltip | `theme.radius.checkbox`, `theme.radius.tooltip` | 8 |

The numbers change with `radius` on the provider (`sharp`, `soft`, `round`, `pill`), which is why the name is used and never the number. In `round` and `pill` every one-line control is a full capsule: button, field, tab, segmented control, toggle, menu row, calendar day. Text areas, cards, dialogs and other surfaces keep a finite corner (16 to 32), and a checkbox stays a rounded square.

### Radius hierarchy

A part inside a rounded container follows the container's curve. There is one formula:

`inner radius = outer radius - gap`, where the gap is the container's border plus its padding, and the result is never below zero.

| Case | Inner radius |
| --- | --- |
| The gap is smaller than the outer radius | outer radius minus the gap. A 24 point panel with 4 points of padding holds 20 point rows. |
| The gap is as large as the outer radius, or larger | A part with several lines takes the smallest corner, `theme.radius.xs`. It does not become square. |
| A card, an option card, a code block, a table or any other part with several lines | The formula sets the most as well as the least, in every radius mode. `round` does not make it a capsule. |
| An item in a menu, a submenu or a sheet with a list | The formula alone, in every radius mode. Pressed, hovered and selected share one corner. In a list of your own, `useItemCorner(gap, role)` gives it. |
| A navigation item or a tree row on a surface with little padding | Its own role, but never squarer than the formula: `useRowCorner(role)`. |
| The container is a capsule | The part inside is a capsule too: `theme.radius.full` minus any gap is still full. |
| A field or a one-line control in a large surface | Its own role. A capsule button in a card is right, and a text area has the corner of the fields beside it. |
| A field can hold several lines or rows | A capsule only while it is one line high: `Math.min(theme.radius.input, theme.radius[7])` stops at 24. |
| Several levels | One level at a time, each from the result of the level around it: 28, a gap of 12, 16, a gap of 8, 8. Never from the outermost corner. |
| The part touches the edge (gap 0) | The container clips it with `overflow: "hidden"`, or it takes the outer radius minus the border. |
| Unequal padding | The larger gap of the two sides that meet in that corner. |

Virtari components work this out themselves: segmented controls, tabs, menus, field actions and bottom navigation, and every card, option card, accordion, alert, code block, table, timeline, stepper and color picker inside a `Card`, `Dialog`, `Drawer`, `Sheet`, `Popover` or another surface. Do not set their inner corners.

For a part of your own inside such a surface, `useCorner(role)` from `@virtari-packages/native-core` gives its role or less. A surface of your own wraps its children in `CornerInside`, so what is inside follows it:

```tsx
<View style={{ padding: theme.space[2], borderRadius: theme.radius.card }}>
  <CornerInside outer={theme.radius.card} gap={theme.space[2]}>{children}</CornerInside>
</View>
```

`innerRadius(outer, gap, own)` is the formula by itself, for two corners in one component; `own` is the least it returns.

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
| Keyboard focus on anything that is pressed | `theme.color.ring`; `Pressable` from `native-primitives` draws it |
| A field while someone types in it | its own edge turns to ink; `FieldFrame` from `native-primitives` draws it from `focused`. No ring and no glow |

`{intent}` is `primary`, `success`, `warning`, `danger`, `info` or `accent`; `{Intent}` is the same word capitalized.

- A page of text (`Editor`, `CodeEditor`) gets no frame while it is edited: the caret already marks the place.
- Use the pairs in the table. Any other pairing has not been checked for contrast. Body text needs 4.5:1; control boundaries, icons, focus rings and selected indicators need 3:1.
- A solid fill takes only its own `theme.color.on{Intent}` ink. `theme.color.onWarning` is dark and the others are light, so never hard-code white.
- The solid step is not text ink. Status text uses `theme.color.{intent}Text`, never `theme.color.{intent}Solid` or `theme.color.{intent}`.
- Never use `theme.palette` or a numbered step in application code. Steps exist to be themed.
- Primary is not an error color. Danger is not decoration. Status is never shown by color alone: add an icon or text. Selection is never shown by tint alone.
- Theming means role overrides on `VirtariProvider` or `ThemeScope`: `colors={createBrand({ primary: … })}`, or a map of role names. It never means writing a color into a component.
- React Native text does not inherit color from a `View`. Inside a control, pass a string or `<Text tone="inherit">`, and the control's ink is used.

### Surface modes

A surface mode answers one question: how does a surface separate from what is behind it? Tonal is built in; every other mode is installed on its own (`npx virtari add surface-<mode>`, or the `native-surface-<mode>` package) and exports one mode object: `bordered`, `elevated`, `glass`, `liquidGlass`, `crystalGlass`. The mode is set with `surfaceStyle={…}` once, on `VirtariProvider` or on a `ThemeScope` around one large region. It is never set for a single card or control and never mixed between sibling surfaces. `Surface` and the components resolve every fill, border and shadow for the active mode, so application code never writes a mode's values itself.

| Mode | Separates by | Rules | Why |
| --- | --- | --- | --- |
| `tonal` (default) | lightness | Each nested level is exactly one step from its parent. No border and no shadow on a resting surface. Fields are filled, with a 3:1 line along the bottom edge. | Tone alone is calm and dense, and works the same in light and dark because it never depends on a shadow being visible. |
| `bordered` | line | Canvas and every surface share one fill. Container borders are quiet; control borders are strong (3:1). Never the same weight for both, no resting shadows, and never a border directly inside a bordered parent. | Lines give the sharpest structure for data-heavy screens. |
| `elevated` | shadow | Three levels only: resting, raised, overlay. In dark, height is shown by a lighter surface, because a shadow on black carries no information. | Shadow reads as physical height, which suits card-based layouts. |
| `glass` | blur over the app's own backdrop | Every fill is 82%, which keeps primary and secondary text at 4.5:1 over any backdrop. Solid fills stay opaque. At most two glass layers. No glass field inside a glass card. | Text sits over colors you do not control, so opacity has a calculated floor and is never chosen by eye. |
| `liquid-glass` | blur with a bright rim, floating bars above it | Everything is glass. Bars, menus, sheets and toasts are the thin floating layer: primary text only, hierarchy from size and weight. Cards, tables and fields are thicker (82%), so secondary text stays readable; a field is translucent but never blurred. Controls take their fill from the mode. Buttons and solid fills stay opaque, one tinted element per view. At most two glass layers, and never glass blurred inside glass. | The rim and the blur say what floats, and the floors keep text readable over content you do not control. Use it over colorful, moving content; over a plain canvas it shows nothing and costs a blur per surface. |

A glass mode brings its own material, so nothing else is passed to the provider. What is drawn depends on the device:

| Device | `glass` | `liquidGlass` | `crystalGlass` |
| --- | --- | --- | --- |
| iOS 26 and later | a blur under a tint at the contrast floor | the system's Liquid Glass | the same for bars, overlays and the drop, light glass for the rest |
| Earlier iOS, web | a blur under the tint | a blur under a clear tint with a lit rim | the same for bars and overlays, light glass for the rest |
| Android 13 and later | a nearly opaque tint without blur | a bending lens | the same, and what scrolls keeps its picture while it moves |
| Android 12 | a nearly opaque tint without blur | a blur | the same for bars and overlays, light glass for the rest |
| Earlier Android | a nearly opaque tint without blur | a nearly opaque tint | the same for bars and overlays, light glass for the rest |
| Reduce Transparency or higher contrast on | solid surfaces with a border | solid surfaces with a border | solid surfaces with a border |

- An overlay always carries a shadow. It floats over unknown content, and that is about stacking, not style.
- A field always has a 3:1 cue: a full border in `bordered` and `liquid-glass`, a bottom line in the other modes. The field component draws it; never remove it and never add a second one.
- `Surface` never blurs inside another glass surface, and it turns secondary text primary on floating liquid glass. Do not work around either.
- Liquid glass and crystal glass are two modes, and the person chooses. Never put one in the place of the other. In `crystalGlass` moving selections, held knobs, bars and overlays are live glass, and buttons, fields, tracks and cards hold still while the page scrolls. `liquidGlass` makes every piece live, on every device: measure a page that scrolls a list of cards on a slow phone, and say so if it drops frames.
- On glass, what is selected is never one faint sign. On a track or a bar of glass it is a raised, nearly opaque fill lighter than the track, with a small shadow, and never a second glass. A part that stands alone (a toggle, a pill, the current page) is filled with the primary color. A chosen card has an outline, a wash and its mark, and a chosen menu row a check and a primary label. The fill differs 3:1 from its neighbor, or at least two signs differ. The components draw this. A control of your own takes `glassSelection(theme)` on a track and `useGlassMode()` when it stands alone.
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
- On Android a custom family has no synthesized weights, so load one file per weight: as faces of one family, or as one name per weight in `fonts`.
- The Virtari typefaces come from `native-fonts`, by app language and not by direction: Geist, Readex Pro for `ar`, Vazirmatn for `fa`, Geist Mono for code. Use `fontsFor(language)` or `useVirtariFonts(files, language)`; do not write a family name in a style.
- A `Text` has one family. Letters it lacks come from the system font, so Persian or Arabic in a Latin-language app is not drawn by Vazirmatn or Readex Pro unless it is wrapped in `<ThemeScope fonts={…}>`.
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
- A control that changes the theme shows its new state first. The app follows `THEME_LEAD` (240 ms) later, with every effect. `ThemeSwitch` does this by itself; another control sets its own state and then calls the transition after `THEME_LEAD`.
- A wave (`native-wave`) is for a rare moment that means something: the theme, a box that becomes something else because of an action, an important success. Never for navigation, tabs, menus, a list that refreshes, an error or a destructive action. The result is also written in words.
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

## One level of selection

Two rows of tabs or segments, one under the other, look the same and mean different things. Nobody can tell which one leads. A screen has one tab-like selector.

| The second level is | Show it as |
| --- | --- |
| a handful of items | the items themselves, together on the screen |
| parts of one topic | headings on one scrolling screen |
| a filter or a period for what is shown | a `Select` in the header of that panel |
| pages with a life of their own | a list, and a screen for each |

```tsx
// Wrong: which row leads?
<Tabs defaultValue="sound">
  <TabsList><TabsTrigger value="sound">Sound</TabsTrigger></TabsList>
  <TabsContent value="sound">
    <SegmentedControl accessibilityLabel="Output">{outputs}</SegmentedControl>
  </TabsContent>
</Tabs>

// Right: one row, and a field for the choice inside it.
<Tabs defaultValue="sound">
  <TabsList><TabsTrigger value="sound">Sound</TabsTrigger></TabsList>
  <TabsContent value="sound">
    <SelectField label="Output"><Select>{outputs}</Select></SelectField>
  </TabsContent>
</Tabs>
```

`BottomNav` is the application's navigation and is not counted, as long as it stands at the bottom and the tabs at the top. The checker reports the clear cases as `VDN027`.

## The marker of the current item

When the marker is a line, it lies on the line of the bar that holds it and the two are one line. It never floats in the middle of the bar, and never sits a few points above the border.

1. `TabsList variant="underline"` and `Nav variant="underline"` inside a `Header` do this by themselves: they take the full height of the row. Do not wrap them in a view with padding or a height.
2. A bar with no line under it uses a filled marker (`TabsList variant="pills"`, `Nav variant="pill"`), never a loose line.

## Error pages

An error page is a full-height screen of its own with the message in the exact middle. `ErrorPage` does both.

1. A failed screen is `ErrorPage` (`fill="screen"`, the default), rendered in place of the screen. It scrolls and adds the safe area itself, so it never goes inside a `SafeAreaView` or a `ScrollView`.
2. When the header and the tab bar still work, use `fill="region"` in place of the content. Its parent has `flex: 1`, or is a `ScrollView` with `flexGrow: 1` in `contentContainerStyle`.
3. The order is picture, code, title, description, actions. No margins, padding or `Center` around the parts.
4. The title says what happened, the description says whether anything was lost and what to do. One solid `Button size="lg"` and at most one ghost button.
5. Technical details go in `footer` with `ErrorPageDetails`, closed. In production show a reference number, never a stack trace or a token.
6. One `ErrorBoundary` directly inside `VirtariProvider` with a screen, and one around each navigator screen with a region and `resetKeys={[route]}`. Set `focusOnMount` on both.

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
| VDN027 | stacked-selectors | a horizontal `TabsList` or `SegmentedControl` directly under another one, or first in the panel of horizontal tabs | one selector, and the second level as in "One level of selection" |
| VDN030 | raw-element | `Text`, `TextInput`, `Pressable`, `Touchable*`, `Switch`, `Modal`, `Button`, `Alert`, `ActivityIndicator` or `SafeAreaView` from react-native; control roles and press handlers on a `View` or a `Text` | the Virtari component |
| VDN031 | package-import | importing `@virtari-packages/*` in a project that has `virtari.json` | import from the local target |
| VDN032 | unnamed-control | a field with no `Field` around it and no `accessibilityLabel`; an icon-only or empty button with no `accessibilityLabel` | a `Field` with a label, or `accessibilityLabel` |
| VDN033 | text-scaling-off | `allowFontScaling={false}`, `maxFontSizeMultiplier` below 2 | let the box grow |
| VDN034 | fixed-text-box | a fixed `height` on a box that holds text, except scrollers | `minHeight` with a size role |
| VDN035 | icon-index-import | importing from `@tabler/icons-react-native` itself | import each icon by its own path |
| VDN036 | bare-text | words directly inside a `View`, `ScrollView` or `Surface`, which crash the app | `Text` or `Heading` |
| VDN037 | hand-sized-icon | `size` on an icon inside a component that has text: `Button`, `Toggle`, `TabsTrigger`, `SegmentedControlItem`, `Chip`, `Badge`, `NavItem`, `InputIcon`, menu and select items, `Heading`, `Text`, `CardTitle`, `AlertIcon` and the like | leave the size out; the component sets it. Beside a heading or a text, use its `leftSection`. See "Icons beside text" |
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
