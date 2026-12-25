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

{{rules:react-native}}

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

{{surface-modes}}

## Motion

{{springs}}

## Native packages in this snapshot

{{native-packages}}

Icons: import each icon by itself, `import IconCheck from "@tabler/icons-react-native/IconCheck"`, because the package index loads thousands. The names are the same as on the web; with the MCP server search the `icons` collection.
