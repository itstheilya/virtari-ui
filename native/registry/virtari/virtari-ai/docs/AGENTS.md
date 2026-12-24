<!-- virtari-native:ai:start -->
## Virtari Native UI contract

Before implementing or reviewing a screen, read `.agents/skills/virtari-native-design-system/SKILL.md` and follow its discovery-first workflow. The lookup tables for spacing, size, shape, color, surfaces, type and motion are in `.agents/skills/virtari-native-foundation-design-rules/references/source.md`; look values up there instead of estimating them.
Search the local Virtari target or registry before creating a component. Add an existing component with the Virtari CLI instead of cloning it from React Native parts.
When no component exists, compose Virtari layout primitives. A reusable component takes every value from `useTheme()`; do not invent spacing values, colors, radii, shadows or motion constants in application code.

Hard rules. Each is enforced by `node src/virtari/ai/virtari-native-check.mjs`:

- Never write a raw value: no hex, rgb or named colors, and no literal numbers for spacing, size, radius, shadow, type, zIndex or motion (strokes of 1 and 2 excepted). Use the roles on `theme`, or a component's props.
- Never guess a name. A `theme.*` name must exist in the installed source.
- Never use `theme.palette` or a numbered color step; use semantic roles, and pair a solid fill only with its own `theme.color.on*` ink.
- Never use `Text`, `TextInput`, `Pressable`, `Touchable*`, `Switch`, `Modal`, `Button`, `Alert` or `ActivityIndicator` from react-native. Use the Virtari component.
- Never position application content with `absolute` or `StyleSheet.absoluteFill`, a negative margin or a `translate` nudge, and never give a box that holds text a fixed height. Lay siblings out with Stack, Cluster, Row or Grid and a gap. This is what prevents overlapping components.
- Never use left and right styles; use start and end. Never turn off font scaling. Every control has a label: a `Field` around it, or `accessibilityLabel`.
- Never draw your own blur or glass, and never write your own spring or timing. `Surface`, `springTo` and `fadeTo` do it.
- Never add a `virtari-allow` exception to make the check pass. Ask the person first.

After every UI change run `node src/virtari/ai/virtari-native-check.mjs` and fix every finding before reporting the work as done. Then look at the screen at 320 and 390 points wide, in light and dark, right-to-left, and with the largest text size: nothing may overlap, clip or scroll sideways, and the keyboard may not cover the focused field. If you cannot run the app, say so and list what was not looked at.

Import components from the local target in `virtari.json` (for example `src/virtari/components/button`), never from `@virtari-packages/*`. Import each icon by itself: `@tabler/icons-react-native/IconCheck`. Wrap the app once in `VirtariProvider`.
<!-- virtari-native:ai:end -->
