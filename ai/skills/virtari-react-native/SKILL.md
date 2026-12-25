---
name: virtari-react-native
description: Use when building, changing or reviewing a React Native or Expo interface with Virtari Native; covers the provider, reading every value from the theme, the web-to-native name map, surfaces and glass, motion, discovery of native packages and the checks that must pass.
---

# Work with Virtari Native

Virtari Native is the same design system as the web packages, built for React Native. `@virtari-packages/react-tabs` is `@virtari-packages/native-tabs`, with the same exports, part names, prop names, values and defaults wherever they make sense on a phone. There is no CSS: every value is read from a theme object, so the one way to do wrong is to write a literal.

## The loop

1. **Discover.** Find the native package in the list below, or with the MCP server call `list_records` with collection `packages` and `platform: "react-native"`. Read its skill (`virtari-native-<name>`) for the exact exports and props. If a web component has no native package yet, compose it from the foundation below; do not port web source by hand.
2. **Compose.** Build screens from Virtari components, `View` rows and columns with gaps from the theme, and `Surface` for anything with a background. See `virtari-react-native-screens`.
3. **Check.** Run `node src/virtari/ai/virtari-native-check.mjs` in the project (the checker is installed there by `npx virtari add virtari-ai`; in the Virtari repository it is `native/scripts/virtari-native-check.mjs`), or with the MCP server pass the files to `check_code` with `platform: "react-native"`. Fix every finding, then run the project's typecheck and tests. Do not report the work as done while the check fails, and do not add a `virtari-allow` comment without asking the person.
4. **Look.** Light and dark, right-to-left, the largest system text size, reduced motion, and the surface style the app ships with. On a small phone and a tablet. If you cannot run the app, say so in the report.

## Set up once

```tsx
import { VirtariProvider } from "@virtari-packages/native-core";

export function App() {
  return (
    <VirtariProvider theme="system" radius="soft">
      <Screens />
    </VirtariProvider>
  );
}
```

`VirtariProvider` supplies the theme, gestures, safe areas and the place overlays are drawn, and follows the device's dark mode, direction, reduced motion, reduced transparency and contrast settings. Put exactly one at the root. Its props: `theme` (`system`, `light`, `dark`, `dark-oled`), `surfaceStyle` (a mode object, tonal when left out), `radius` (`soft`, `sharp`, `round`, `pill`), `density` (`touch`, `compact`), `dir`, `motion`, `colors` (brand overrides by role name), and `fonts`. `ThemeScope` re-themes one region.

## Every value comes from the theme

```tsx
import { View } from "react-native";
import { createStyles, useTheme } from "@virtari-packages/native-core";

const useStyles = createStyles((t) => ({
  row: { flexDirection: "row", alignItems: "center", gap: t.spacing.clusterGap },
  title: { ...t.type("lg", "semibold"), color: t.color.text },
}));
```

| Web | Native |
| --- | --- |
| `var(--vds-color-text-muted)` | `theme.color.textMuted` |
| `var(--vds-space-4)` | `theme.space[4]` |
| a spacing role such as `var(--vds-stack-gap)` | `theme.spacing.stackGap` (also `labelGap` 6, `clusterGap` 8, `gapRelated` 12, `slotGap` 16, `gapSection` 24, `insetSurface` 24) |
| `var(--vds-size-md)` | `theme.size.md`, which is 44 at touch density |
| `var(--vds-radius-card)` | `theme.radius.card` |
| `font-size` and `line-height` | `theme.type("sm", "medium")`, a complete text style |
| a surface, overlay or navigation background with its border and shadow | `<Surface role="surface" \| "overlay" \| "navigation" radius={…}>` |
| a transition on a spring token | `springTo(value, "settle", reduced)` from `native-utils` |
| an opacity or color transition | `fadeTo(value, "fast")` |
| `onClick` | `onPress` |
| `className` and `style` | `style` |
| `margin-inline-start`, `inset-inline-end` | `marginStart`, `end` |
| `data-state` selectors | plain props and state |
| hover | the pressed state; `onHoverIn` exists only with a pointer |
| `asChild` | `asChild`, through `Slot` or `Pressable` |

The foundation packages: `native-core` (provider, `useTheme`, `createStyles`, `Surface`, `useDirection`, `useReducedMotion`, `Portal`, field context), `native-tokens` (the theme), `native-utils` (`springTo`, `fadeTo`, `useControllableState`, ref types), `native-primitives` (`Pressable`, `Slot`, `Overlay`, `usePresence`, `useAnchor`, `Collapse`, `FieldFrame`), `native-travel` (`useTravel`, the selection that slides and can be dragged), `native-icons` (`<Icon icon={IconCheck} />`), `native-text` (`Text`, `Heading`), and one package per surface mode other than tonal: `native-surface-bordered`, `native-surface-elevated`, `native-surface-glass`, `native-surface-liquid-glass`, `native-surface-crystal-glass`.

## Rules

| ID | Fails on | Do instead | Checked by |
| --- | --- | --- | --- |
| VDN001 | hex, `rgb()`, `hsl()`, a gradient string or a named color in styles, color props or anywhere in code; `PlatformColor` and `DynamicColorIOS` | a color role from the tables above | node src/virtari/ai/virtari-native-check.mjs |
| VDN002 | literal numbers in margin, padding, gap or insets, also added to an inset or a token; strokes other than 1 and 2; a token scaled by an arbitrary factor; a raw `gap` or `padding` prop | a spacing role or `theme.space` | node src/virtari/ai/virtari-native-check.mjs |
| VDN003 | literal numbers in width, height, their minimum and maximum, and `flexBasis`; a numeric `size` prop on a Virtari component | `theme.size`, `theme.layout`, a size prop, `%` or `flex` | node src/virtari/ai/virtari-native-check.mjs |
| VDN004 | any literal radius, in a style or a `radius` prop | a `theme.radius` role | node src/virtari/ai/virtari-native-check.mjs |
| VDN005 | a hand-written `boxShadow` or `filter`, and the `shadow*` and `elevation` styles with literal values | `Surface` or `theme.elevation` | node src/virtari/ai/virtari-native-check.mjs |
| VDN006 | literal font size, line height, weight, family or letter spacing; numbers given to `theme.type()` | `Text`, `Heading`, `theme.type()` | node src/virtari/ai/virtari-native-check.mjs |
| VDN007 | any layer number other than `0`, `1`, `-1` | a `theme.layer` role | node src/virtari/ai/virtari-native-check.mjs |
| VDN008 | `withTiming` or `withSpring` with literal numbers, an easing or no config; literal delays and durations; endless `withRepeat`; `Animated` and `LayoutAnimation` from react-native | `springTo`, `fadeTo` | node src/virtari/ai/virtari-native-check.mjs |
| VDN010 | a theme name that is not installed, such as `theme.color.foo`, an unknown spring or an unknown role in `colors` | a real name; the checker suggests the closest | node src/virtari/ai/virtari-native-check.mjs |
| VDN014 | comparing the window width with a number | `theme.breakpoint` | node src/virtari/ai/virtari-native-check.mjs |
| VDN015 | `theme.palette` and numbered color steps | a semantic color role | node src/virtari/ai/virtari-native-check.mjs |
| VDN020 | `marginLeft`, `paddingRight`, `left`, `right`, `borderTopLeftRadius`, `textAlign: "left"` | start and end | node src/virtari/ai/virtari-native-check.mjs |
| VDN021 | `position: "absolute"`, `StyleSheet.absoluteFill` | layout primitives and overlay components | node src/virtari/ai/virtari-native-check.mjs |
| VDN022 | negative margins, negative insets, a fixed `translateX` or `translateY` | change the parent's gap or padding role | node src/virtari/ai/virtari-native-check.mjs |
| VDN025 | `surfaceStyle` on a `ThemeScope` around a single card, field or control | set the mode once, on the app or a large region | node src/virtari/ai/virtari-native-check.mjs |
| VDN026 | importing `expo-blur`, `expo-glass-effect` or another blur package; `backdropFilter` | `Surface`, and a glass mode on the provider: `surfaceStyle={glass}` | node src/virtari/ai/virtari-native-check.mjs |
| VDN027 | a horizontal `TabsList` or `SegmentedControl` directly under another one, or first in the panel of horizontal tabs | one selector, and the second level as in "One level of selection" | node src/virtari/ai/virtari-native-check.mjs |
| VDN030 | `Text`, `TextInput`, `Pressable`, `Touchable*`, `Switch`, `Modal`, `Button`, `Alert`, `ActivityIndicator` or `SafeAreaView` from react-native; control roles and press handlers on a `View` or a `Text` | the Virtari component | node src/virtari/ai/virtari-native-check.mjs |
| VDN031 | importing `@virtari-packages/*` in a project that has `virtari.json` | import from the local target | node src/virtari/ai/virtari-native-check.mjs |
| VDN032 | a field with no `Field` around it and no `accessibilityLabel`; an icon-only or empty button with no `accessibilityLabel` | a `Field` with a label, or `accessibilityLabel` | node src/virtari/ai/virtari-native-check.mjs |
| VDN033 | `allowFontScaling={false}`, `maxFontSizeMultiplier` below 2 | let the box grow | node src/virtari/ai/virtari-native-check.mjs |
| VDN034 | a fixed `height` on a box that holds text, except scrollers | `minHeight` with a size role | node src/virtari/ai/virtari-native-check.mjs |
| VDN035 | importing from `@tabler/icons-react-native` itself | import each icon by its own path | node src/virtari/ai/virtari-native-check.mjs |
| VDN036 | words directly inside a `View`, `ScrollView` or `Surface`, which crash the app | `Text` or `Heading` | node src/virtari/ai/virtari-native-check.mjs |
| VDN037 | `size` on an icon inside a component that has text: `Button`, `Toggle`, `TabsTrigger`, `SegmentedControlItem`, `Chip`, `Badge`, `NavItem`, `InputIcon`, menu and select items, `Heading`, `Text`, `CardTitle`, `AlertIcon` and the like | leave the size out; the component sets it. Beside a heading or a text, use its `leftSection`. See "Icons beside text" | node src/virtari/ai/virtari-native-check.mjs |
| VDN090 | a `virtari-allow` comment with no rule ID, more than one rule ID, a reason shorter than three words, or no matching finding | write the reason, or delete the comment | node src/virtari/ai/virtari-native-check.mjs |

Until every rule above has an automatic check, these hold without exception:

1. **No raw values.** No hex color, no number for spacing, size, radius, font size or duration in application styles. Geometry that only a drawing needs lives in a component's `.tokens.ts` file.
2. **Every pressable is the Virtari `Pressable`** (or a Virtari component built on it). It brings the spring, the press light, the focus ring, the disabled state and a 44 point touch target. Never `TouchableOpacity`, never your own opacity or scale on press.
3. **Never a bare string in a `View`.** Text goes in `Text` or `Heading` from `native-text`.
4. **Everything has a role, a name and a state**: `accessibilityRole`, `accessibilityLabel` for anything without visible text, `accessibilityState`. Words come from props, so they can be translated.
5. **Start and end, never left and right**: `marginStart`, `paddingEnd`, `start`, `end`. Layout mirrors by itself; transforms, gestures and measured positions do not, so multiply those by `useDirection() === "rtl" ? -1 : 1`.
6. **Nested corners follow the container.** Inner radius = outer radius minus the gap (border plus padding), never below zero: `innerRadius(outer, gap, own)` from `native-core`. `own` is the least it returns. With several levels, one level at a time. A card or another part with several lines is never rounder than this, also in `round`; fields and one-line controls keep their role. Components do this themselves; for your own part in a surface use `useCorner(role)`, and wrap the children of your own surface in `CornerInside`.
7. **An icon beside text has no `size`.** `<Heading leftSection={<Icon icon={IconUsers} />}>`, and the same in `Text`, `Button` and every other component with text. The text decides the size: 12 takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32.
8. **Text grows.** Never a fixed `height` on a box that holds text; use `minHeight`. Never turn off font scaling.
9. **Springs move things, fades fade them.** Exits are shorter than entrances and never bounce. Pass `useReducedMotion()` to every `springTo`. Never animate a text color with a spring.
10. **Glass comes from `Surface`.** Never draw your own blur, never lower a fill's opacity, never glass inside glass. Which parts are glass in each surface style is decided by the theme, not by the screen. A selected part on glass is a nearly opaque fill lighter than its track, or the accent fill, with a label that differs from the others: never a faint shade.
11. **Status is never color alone.** Add an icon, text or shape. A solid fill takes only its own `on…` ink.
12. **Overlays** use `usePresence`, `Overlay` and `Surface role="overlay"`, with `useAnchor` when they belong to a trigger, and render only while `presence.mounted`.

## The surface modes

Tonal is built in. Every other mode is installed on its own, with `npx virtari add surface-<mode>` (or `npx virtari init --surface <mode>`), and exports one object: `bordered`, `elevated`, `glass`, `liquidGlass` or `crystalGlass`. Install only the mode the app ships.

```tsx
import { liquidGlass } from "./virtari/surfaces/liquid-glass"; // or @virtari-packages/native-surface-liquid-glass

<VirtariProvider surfaceStyle={liquidGlass}>
```

`liquidGlass` makes every piece live, on every device. `crystalGlass` is a mode of its own, light enough to scroll on a phone: moving selections, bars and overlays are live, and the rest holds still while things move. Use the one the person named and never swap one for the other. When nobody named one, `crystalGlass` suits an app with long lists.

Set `surfaceStyle` once on the provider, never as a string. A glass mode brings its own material. Components and `Surface` draw the mode; application code uses the same roles in every mode and never imports a mode inside a component.

| Mode | Separates by | Use for | Never |
| --- | --- | --- | --- |
| `tonal` | lightness | the default: dense product screens that must read the same in light and dark | a border or a shadow on a resting surface |
| `bordered` | line | data-heavy screens: tables, settings, admin tools | the same border weight on a container and a control, a resting shadow, or a border directly inside a bordered parent |
| `elevated` | shadow | card-based and marketing layouts | more than three heights (resting, raised or hover, overlay), or a shadow as the only cue in dark |
| `glass` | blur over the application's own backdrop | media-rich or branded screens where surfaces sit over imagery or color | more than two glass layers, a glass field inside a glass card, or secondary text on thin glass |
| `liquid-glass` | translucent glass on every surface, control, bar and overlay, each with its own fill, tone filter and rim | applications that want the whole interface in glass over a colorful or moving backdrop; prefer tonal or glass for reading-heavy pages | your own backdrop-filter; a fill with lowered opacity; a blurred surface inside another; more than one tinted element per view |
| `crystal-glass` | the glass of liquid glass, live where the finger is and drawn once everywhere else | long pages on phones, and older or weaker devices, in an application that wants the look of liquid glass | as a silent replacement for liquid glass; together with useLiquidGlass(); your own backdrop-filter; a fill with lowered opacity |

## Motion

| Spring | Use for | Web | React Native |
| --- | --- | --- | --- |
| bud | A small part arriving from its body: chip, tag, clear button. | `--vds-spring-bud` with `--vds-spring-bud-duration` | `springTo(value, "bud", reduced)` |
| gel | A pulled control swinging back to rest. | `--vds-spring-gel` with `--vds-spring-gel-duration` | `springTo(value, "gel", reduced)` |
| glide | A large surface travelling: dialog, drawer, sidebar, carousel, progress. | `--vds-spring-glide` with `--vds-spring-glide-duration` | `springTo(value, "glide", reduced)` |
| press | A control under a finger, a dialog arriving, a checkmark landing. | `--vds-spring-press` with `--vds-spring-press-duration` | `springTo(value, "press", reduced)` |
| quick | Leaving: closing height, a highlight moving between rows. No bounce. | `--vds-spring-quick` with `--vds-spring-quick-duration` | `springTo(value, "quick", reduced)` |
| settle | A selection landing: tab indicator, sidebar, disclosure, list rows. | `--vds-spring-settle` with `--vds-spring-settle-duration` | `springTo(value, "settle", reduced)` |
| slide | A menu or popover opening, a switch knob, an accordion: a selection travelling. | `--vds-spring-slide` with `--vds-spring-slide-duration` | `springTo(value, "slide", reduced)` |
| swell | Hover growth. It wobbles, so keep the scale change small. | `--vds-spring-swell` with `--vds-spring-swell-duration` | `springTo(value, "swell", reduced)` |

## Native packages in this snapshot

- `virtari-native-accordion`: A group of rows that open in place, one at a time or several, and FAQAccordion for a list of questions.
- `virtari-native-alert`: Message in the page about something that happened, in four severities.
- `virtari-native-alert-dialog`: Confirmation that has to be answered, with action and cancel buttons in the right colors.
- `virtari-native-avatar`: Round picture of a person with initials as a fallback and stable identity colors.
- `virtari-native-badge`: Short status, count, dot or removable tag with separate intent and appearance.
- `virtari-native-bottom-nav`: The bar of three to five destinations at the bottom of a phone screen, which becomes a side rail on tablets and a low bar on a phone held sideways, with a mark that slides and can be dragged, badges, an action button and glass.
- `virtari-native-breadcrumb`: Trail of links to the levels above the current screen, with a menu for the folded middle.
- `virtari-native-button`: Press action with intent colors, five variants, icon slots and a loading state.
- `virtari-native-button-group`: Related buttons in a row or column, separate or joined into one bar.
- `virtari-native-card`: Surface for one group of content, with header, content and footer sections and concentric nested corners.
- `virtari-native-carousel`: Slides that follow the finger and land on a spring, with dots, buttons, looping and autoplay that can be paused.
- `virtari-native-charts`: Nineteen charts drawn with Skia: lines, bars, shares, flows, grids and live data, with the same props and look as the web pack.
- `virtari-native-charts-core`: Chart types, number formats, springs, mark sizes and path geometry, the same as on the web.
- `virtari-native-checkbox`: Independent choices as bare boxes, labeled rows, cards and pills.
- `virtari-native-chip`: Compact label for a person, filter or selection, with icon, label and remove parts.
- `virtari-native-code`: Inline code, read-only code blocks and a code editor built on a text input, highlighted by a small built-in tokenizer.
- `virtari-native-collapsible`: One region that opens and closes in place, with a trigger that announces its state.
- `virtari-native-color-engine`: OKLCH color scales, contrast checks and accent suggestions in plain JavaScript, and createBrand, which turns a brand color into theme overrides.
- `virtari-native-color-picker`: Color and gradient editor with a draggable area, sliders, value fields and swatches.
- `virtari-native-color-ring`: Picks a hue by turning a liquid bead around a ring, with the same motion as on the web.
- `virtari-native-command`: Command palette with fuzzy search, groups and keywords, in a bottom sheet or on the page.
- `virtari-native-copy-button`: Copies text to the clipboard and shows the result in place.
- `virtari-native-core`: Provider, theme hooks, Surface, text plumbing, field context and the portal every overlay uses.
- `virtari-native-data-table`: Data table with sorting, search, filters, selection, paging, endless loading, resizing, cell editing, swipe actions, cards, a compact list, and rows and columns that can be dragged.
- `virtari-native-date-picker`: Calendar, range calendar, typed date and time fields, and date pickers that open in a bottom sheet, in any calendar system of @internationalized/date.
- `virtari-native-dialog`: Modal dialog that stays above the keyboard, with fixed header and footer, a scrolling body and a built-in close button.
- `virtari-native-drawer`: Panel from any edge that follows the finger, with snap points, a scrolling body that hands over to the drag, and keyboard avoidance.
- `virtari-native-dropdown-menu`: Menu of actions that grows out of its trigger, with submenus, checkbox and radio items, and slide-to-choose.
- `virtari-native-editor`: A block editor made of native text inputs, with no outside dependency, that runs in Expo Go: headings, nested lists, to-dos, quotes, callouts, toggles, tables, code, images, your own blocks, marks with colors, mentions, comments, find and replace, block selection, and Markdown and HTML in and out.
- `virtari-native-editor-document`: The document every Virtari editor can open, as plain TypeScript with no React and no react-native: its types, the functions that change it, and HTML and Markdown in and out. For a converter, a server or a reader that must not load the editor.
- `virtari-native-editor-formats`: Opens and saves documents that were not made on a phone: Lexical JSON of the web editor (react-editor) and Yoopta JSON of the block editor Virtari had on the web before to the native editor's document and back with nothing lost, plus one door that tells which format a stored document is in. Plain TypeScript that stands on native-editor-document alone: no React, no react-native and none of the editor's components come with it, so a server can run it.
- `virtari-native-editor-toolbar`: The formatting bar that editors share: groups of tools above the keyboard or above the document, panels for blocks, colors and choices, a list of suggestions, and a link row.
- `virtari-native-empty-state`: What to show when there is nothing: a picture, a reason and a next step.
- `virtari-native-error-page`: A full-height, centered screen for a crash, a missing page, no access, no connection or maintenance, and the error boundary that shows it.
- `virtari-native-fieldset`: Field wires a label, helper text, error and counter to the control inside it; Fieldset groups fields under a legend.
- `virtari-native-file-upload`: File picking with limits, validation messages and a list with thumbnails, progress, retry and remove.
- `virtari-native-flag`: Country and region flags at one size and shape. They use the device's own flag emoji, so more than 250 flags add almost nothing to the app.
- `virtari-native-flow`: A node canvas that pans and pinches, with nodes a finger can drag, SVG edges, handles, controls, a mini map, a layered layout helper and persistence.
- `virtari-native-fonts`: The Virtari typefaces for React Native: Geist, Geist Mono, Vazirmatn for Persian and Readex Pro for Arabic, chosen by language and loaded with expo-font.
- `virtari-native-form`: Form scope with next-field and submit behaviour, a keyboard-safe scroller, plus FormField, FormItem, FormLabel, FormControl, FormDescription and FormMessage.
- `virtari-native-header`: App bar with rows for actions, titles and filters, a large title that collapses on scroll, and rows that hide or stay.
- `virtari-native-icons`: Icon wrapper that takes any Tabler icon and follows the control it sits in.
- `virtari-native-input`: Single-line text field with icons, addons, a clear button, password reveal and a password strength meter.
- `virtari-native-kbd`: Keycaps and shortcuts, for tablets and phones with a keyboard attached.
- `virtari-native-label`: Text that names a control, with a required marker and press-to-focus.
- `virtari-native-language-picker`: Language choice in a sheet with search, from a catalog of about 240 languages and regional variants, with names in English, Persian, Arabic and the language itself.
- `virtari-native-layout`: Page and flow primitives: Section, Main, Row, Col, Container, Stack, Cluster, Grid, Sidebar and Center.
- `virtari-native-nav`: Navigation landmark with links, groups, badges and submenus that unfold in place, open as a popover, or shrink to an icon rail.
- `virtari-native-number-input`: Number field with plus and minus buttons that repeat while held, optional sideways drag, limits and local digits.
- `virtari-native-otp-input`: One-time code entry: one real text field under a row of cells, with SMS autofill, paste, and refused and accepted states.
- `virtari-native-pagination`: Page controls for a list or table: previous and next, page numbers with a highlight that can be dragged, a range, and rows per page.
- `virtari-native-phone-input`: Phone number field with a searchable country sheet, formatting while typing and an E.164 result.
- `virtari-native-popover`: Small interactive panel that grows out of its trigger and stays on screen.
- `virtari-native-primitives`: Behaviour without a look of its own: Pressable, Overlay, presence, anchoring, Collapse and FieldFrame.
- `virtari-native-progress`: How much is done, as a bar or a ring, or that work goes on when the amount is unknown.
- `virtari-native-radio-group`: One choice out of a few, as radios, cards, pills or a segmented bar with a draggable tile.
- `virtari-native-scroll-area`: A scrolling region with edge fades, arrow buttons, an end-reached callback, or a marquee that can be dragged and paused.
- `virtari-native-segmented-control`: One choice out of two to five, all visible, on a track whose tile can be dragged.
- `virtari-native-select`: Select for one value, Combobox for search and several values, and SelectField for a label, help and error. Short lists open as a menu, long ones as a sheet with search.
- `virtari-native-separator`: Thin line between regions, horizontal or vertical, with optional words in the middle.
- `virtari-native-shaders`: Themed backgrounds and textures drawn on the graphics chip with Skia, with the same shaders, palettes and props as the web pack.
- `virtari-native-shaders-core`: Shader sources, palettes, grain and cost limits, the same as on the web.
- `virtari-native-sheet`: The panel for a choice: a bottom sheet on a phone, a popover at its trigger on a tablet and a centred panel in a low window.
- `virtari-native-sidebar`: Side navigation that is a drawer following the finger on phones, an icon rail on medium windows and a full column on wide ones.
- `virtari-native-skeleton`: Placeholder shapes while content loads, and a crossfade to the real content.
- `virtari-native-slider`: Picks a number or a range by dragging, with marks, a value bubble and a vertical layout.
- `virtari-native-spinner`: Activity of unknown length in six shapes, five sizes and three speeds.
- `virtari-native-stepper`: Progress through a few numbered steps, across or down, with a status every step says aloud.
- `virtari-native-surface-bordered`: The bordered surface mode for Virtari Native: surfaces separate by a line.
- `virtari-native-surface-crystal-glass`: The crystal glass surface mode for Virtari Native: liquid glass that is light enough to scroll. Moving selections, bars and overlays are live glass, and controls, fields and cards hold still while the page moves.
- `virtari-native-surface-elevated`: The elevated surface mode for Virtari Native: surfaces separate by a shadow.
- `virtari-native-surface-glass`: The glass surface mode for Virtari Native: surfaces separate by a blurred backdrop, drawn with expo-blur.
- `virtari-native-surface-liquid-glass`: The liquid glass surface mode for Virtari Native: clear glass with a lit rim on cards, bars, overlays and controls. The system's Liquid Glass on iOS 26, a thin blur before it, a lens on Android and a toned backdrop on the web.
- `virtari-native-switch`: An on or off setting that takes effect at once, tapped or dragged.
- `virtari-native-table`: Table parts for small, hand-written tables, with measured columns, sideways scrolling, pinned columns, density, striping and selected rows.
- `virtari-native-tabs`: Tabs with nine looks, an indicator that travels on a spring and can be dragged, a list that scrolls, and panels that swipe.
- `virtari-native-tag-input`: Text field that turns words into removable tags, with paste, validation and spoken feedback.
- `virtari-native-text`: Text and Heading with the Virtari type scale, tones and direction-aware alignment.
- `virtari-native-textarea`: Multi-line text field that grows with its text between minRows and maxRows.
- `virtari-native-theme-switch`: Nine animated switches between the light and the dark theme, with the same drawings as on the web.
- `virtari-native-theme-transition`: Changes the theme of the whole app behind a wave, dripping paint, a ripple, a circle or blinds, or through water that bends the screen, drawn with Skia.
- `virtari-native-timeline`: Events in order along a line, vertical or horizontal, with status marks, cards, badges and times.
- `virtari-native-toast`: Short messages above the app that can be swiped away, stacked, updated by a promise and answered with an action.
- `virtari-native-toggle`: A button that stays pressed, such as Bold or Favorite.
- `virtari-native-tokens`: The Virtari theme for React Native: color roles, spacing, sizes, radii, type, shadows, layers and spring laws, resolved from the web tokens.
- `virtari-native-tooltip`: Short extra words about a control: hold it, hover it or focus it.
- `virtari-native-travel`: The selection that travels: a spring-driven indicator a finger can drag between items, and the drop of clear glass it becomes.
- `virtari-native-tree-view`: Nested rows that unfold in place, with optional single or multiple selection.
- `virtari-native-utils`: Springs, fades and the small hooks every Virtari Native component is built with.
- `virtari-native-visually-hidden`: Text that a screen reader speaks and nobody sees.
- `virtari-native-wave`: Sends one wave of color across the app or a box, for a change of theme, a box whose content changes or a confirmation, drawn with Skia. The new content comes in behind the wave, and the wave bends what it passes.

Icons: import each icon by itself, `import IconCheck from "@tabler/icons-react-native/IconCheck"`, because the package index loads thousands. The names are the same as on the web; with the MCP server search the `icons` collection.
