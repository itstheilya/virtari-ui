# Building a Virtari Native component

Virtari Native mirrors the web packages one to one: `@virtari-packages/react-tabs` is `@virtari-packages/native-tabs`, with the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Someone who knows the web version should be able to guess the native one. `packages/native-button` is the reference implementation.

## Files

```
packages/native-<name>/
  src/<Component>.tsx          behaviour and markup
  src/<Component>.tokens.ts    every size, color and motion choice, read from the theme
  src/index.ts                 public exports, types included
  test/<Component>.test.tsx    behaviour and accessibility
apps/example/src/pages/<Component>Page.tsx   exports <Component>Page, built from <Demo> and <DemoRow>
ai/authoring/native-<name>.json              guidance the skill is generated from
```

`package.json`, `README.md`, skills and page lists are generated. Do not write them.

## From web to native

| Web | Native |
| --- | --- |
| `onClick` | `onPress` |
| `className`, `style` | `style` |
| `var(--vds-color-text-muted)` | `theme.color.textMuted` |
| `var(--vds-surface-bg)`, `--vds-overlay-bg`, `--vds-navigation-bg` with border and shadow | `<Surface role="surface \| overlay \| navigation" radius={…}>` |
| `var(--vds-field-bg)` and its border and ring | `<FieldFrame>` or `fieldFrameStyle(theme, …)` |
| `var(--vds-slot-gap)`, `--vds-space-2-5` | `theme.spacing.slotGap`, `theme.space[2.5]` |
| `var(--vds-size-md)` | `theme.size.md` (44 on touch) |
| `var(--vds-radius-card)` | `theme.radius.card` |
| `font-size` and `line-height` | `theme.type("sm", "medium")` |
| `transition: … var(--vds-spring-settle)` | `springTo(value, "settle", reduced)` |
| opacity or color transition | `fadeTo(value, "fast")` |
| `asChild` | `asChild`, through `Slot` or `Pressable` |
| `margin-inline-start`, `inset-inline-end` | `marginStart`, `end` |
| `data-state` selectors | plain props and state |
| hover | same as pressed; `onHoverIn` only exists with a pointer |

## Rules

1. **No raw values.** Colors, spacing, sizes, radii, type, shadows, layers and motion come from the theme. Geometry a drawing needs (a 2 point ring, an 18 point checkbox) lives in the `.tokens.ts` file.
2. **Strings in children work.** Pass children through `controlText()` and publish color, type and icon size with `ContentStyleContext`, as Button does. Never put a bare string in a `View`.
3. **Every pressable is `Pressable` from `native-primitives`.** It brings the spring, press light, focus ring, disabled state and a 44 point hit area. Pick `scale`: `control`, `icon`, `chip`, `wide`, `card` or `none`.
4. **Everything has a role, a name and a state.** `accessibilityRole` (or `role` for the newer ones), `accessibilityState`, `accessibilityValue`, `accessibilityActions` where a gesture is the only other way. Developer-supplied words, never hard-coded English that cannot be replaced: give each built-in label a prop with an English default.
5. **Controls read their field.** `useFieldControl(props)` merges label, hint, error, disabled, required and read-only from the surrounding `Field`.
6. **Controlled and uncontrolled.** `value`/`defaultValue`/`onValueChange` through `useControllableState`.
7. **Right-to-left.** Use start and end. Layout mirrors by itself; transforms, gestures and measured positions do not, so multiply by `useDirection() === "rtl" ? -1 : 1`. A measured, absolutely placed element sits in an `absoluteFill` view with `direction: "ltr"`.
8. **Motion.** Springs move things, `fadeTo` fades them. Exits are shorter than entrances and never bounce. Pass `useReducedMotion()` on. Never animate text color with a spring. Nothing moves by itself for over five seconds without a pause control, except a busy indicator.
9. **Overlays** use `usePresence` + `Overlay` + `Surface role="overlay"`, and `useAnchor` when they belong to a trigger. A `Portal` keeps theme and direction but no other context, so provide your component's own context again inside it. Render the overlay only while `presence.mounted`.
10. **Glass** comes from `Surface`, which draws the material of the active mode. Never draw your own blur, and never import a `native-surface-*` package in a component: the app picks the mode, and a component reads `theme.surface` and `theme.surfaceStyle`. In `liquid-glass`, cards and fields take the thicker content glass and what floats takes the thin one; `Surface` decides by `role`.
11. **Status is never color alone.** Add an icon, text or shape. A solid fill takes only its own `on…` ink.
12. **Text grows.** Never give a box that holds text a fixed height. Use `minHeight`. Do not turn off font scaling.
13. **Refs** are typed with `ViewRef`, `TextRef`, `TextInputRef`, `ScrollViewRef` from `native-utils`, and `ref` is an ordinary prop.

## Worklets

Gestures use the hooks of Gesture Handler 3 (`usePanGesture({ onActivate, onUpdate, onFinalize })`) with `<GestureDetector gesture={…} touchAction="pan-y">`. The Worklets compiler rejects a spread inside the config object. Call back to React with `scheduleOnRN` from `react-native-worklets`. Do not read `sharedValue.value` while rendering.

## Foundation in one glance

- `native-core`: `VirtariProvider`, `ThemeScope`, `useTheme`, `createStyles`, `useDirection`, `useReducedMotion`, `Surface`, `BaseText`, `controlText`, `readableText`, `ContentStyleContext`, `useContentStyle`, `FieldContext`, `useFieldControl`, `Portal`, `PortalHost`, and everything from `native-tokens`
- `native-utils`: `SPRINGS`, `springTo`, `fadeTo`, `rubberBand`, `withAlpha`, `useControllableState`, `useEvent`, `mergeRefs`, `composeHandlers`, ref types
- `native-primitives`: `Pressable`, `Slot`, `Overlay`, `usePresence`, `useAnchor`, `useDismissKey`, `Collapse`, `FieldFrame`, `fieldFrameStyle`, `SpinnerRing`
- `native-travel`: `useTravel` (a selection indicator that springs between items and can be dragged), `TravelDrop` and `GlassDrop` (the clear drop it becomes in liquid glass)
- `native-icons`: `<Icon icon={IconCheck} />`; import each icon by itself, `import IconCheck from "@tabler/icons-react-native/IconCheck"`, because the package index loads thousands
- `native-text`: `Text`, `Heading`
- `native-surface-bordered`, `-elevated`, `-glass`, `-liquid-glass`, `-crystal-glass`: one mode object each, for `surfaceStyle`. Only an app imports them

## Checks

- `pnpm typecheck` and `pnpm test`
- `node scripts/shoot.mjs <Page>` photographs a page in light and dark. Also look at `--style=glass`, `--style=liquid-glass`, `--dir=rtl` and `--radius=pill`.
