---
name: virtari-react-native-screens
description: Use when building a whole screen in a React Native or Expo app with Virtari Native, such as a list, a form, a settings screen, a detail screen or a tab layout; gives the screen skeleton, spacing by relationship, safe areas, keyboard and scrolling rules that keep content from overlapping.
---

# Build a screen with Virtari Native

Read `virtari-react-native` first. On a phone, overlap comes from four things: absolute positioning, fixed heights on text, ignoring the safe area, and the keyboard covering fields. This skeleton removes all four.

## The skeleton

```tsx
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStyles } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Heading, Text } from "@virtari-packages/native-text";

const useStyles = createStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.color.bg },
  content: { padding: t.space[4], gap: t.spacing.gapSection, width: "100%", maxWidth: t.layout.containerWidthSm, alignSelf: "center" },
  header: { gap: t.spacing.labelGap },
  group: { gap: t.spacing.stackGap },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: t.spacing.clusterGap },
}));

export function ProjectScreen({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Heading level={1} size="6">Project</Heading>
          <Text tone="muted">Details people on your team can see.</Text>
        </View>
        <View style={styles.group}>{/* fields or rows */}</View>
        <View style={styles.actions}>
          <Button onPress={onSave}>Save</Button>
          <Button variant="outline" onPress={onCancel}>Cancel</Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

- `SafeAreaView` keeps content out of the notch, the home indicator and system bars. A bar or bottom navigation that touches the screen edge is a `Surface role="navigation"` with `flat`, and adds the inset as its own padding.
- One `ScrollView` (or a list) per screen owns scrolling. `contentContainerStyle` carries the padding and the gap. Children never carry outer margins.
- `maxWidth` with `alignSelf: "center"` keeps a readable column on tablets.

## Spacing by relationship

| Between | Use |
| --- | --- |
| an icon and its label | `theme.spacing.gapIcon` (8), or `gapIconCompact` (4) in dense controls |
| a label and its helper or a title and its subtitle | `theme.spacing.labelGap` (6) |
| chips, buttons or filters in a wrapping row | `theme.spacing.clusterGap` (8) |
| closely related siblings | `theme.spacing.stackGap` or `gapRelated` (12) |
| fields in a form, cards in a list, slots of a surface | `theme.spacing.slotGap` or `gapGroup` (16) |
| sections of a screen, and the padding inside a surface | `theme.spacing.gapSection` and `insetSurface` (24) |

The gap inside a group is always smaller than the gap between groups. Use `gap` on the parent `View`; it works in rows, columns and wrapped rows.

## Layout rules

1. A row that may run out of room has `flexWrap: "wrap"`, or its growing child has `flex: 1` and `minWidth: 0`. A row of two buttons on a small phone must wrap or stack, never shrink its labels.
2. A button stretches in a column like any view. Use `alignSelf` to let it hug its label, and `fullWidth` to fill a row.
3. No `position: "absolute"` for content. It is for a measured indicator inside a component, and for overlays, which Virtari's overlay parts already place.
4. No fixed `height` on anything that holds text. Use `minHeight: theme.size.md` for a control-sized row.
5. Touch targets are at least 44 points. Virtari pressables guarantee it; a custom small icon button uses the Virtari `Pressable` with `scale="icon"`.
6. A long list is a `FlatList` or `SectionList`, never a `ScrollView` with hundreds of children, and never a list nested inside a `ScrollView` in the same direction.
7. A screen with fields scrolls, sets `keyboardShouldPersistTaps="handled"`, and keeps the primary action reachable when the keyboard is open (inside the scroll content, or in a bar that moves with the keyboard).
8. Surfaces: a card, panel or sheet is a `Surface` with the radius role for its kind (`theme.radius.card`). Its padding is `theme.spacing.insetSurface`. A tile inside it takes `innerRadius(theme.radius.card, gap, theme.radius.xs)`, where the gap is the padding between the two. Do not put a `Surface` directly inside a `Surface` of the same role.
9. A screen has one tab-like selector. Never put a `SegmentedControl` or a second `TabsList` under a row of tabs (`VDN027`): show the items together, use headings, or a `Select` in the header of the panel.
10. A line marker lies on the bottom line of its header. `TabsList variant="underline"` and `Nav variant="underline"` do it when they stand directly in the `Header`, with no padded view around them. A bar with no line uses the pill variant.

## States every screen needs

Loading (a spinner or skeleton in place of content, the button's `loading` for a submit), empty (a short explanation and one action), error (text plus an icon, announced to assistive technology), and offline or retry where data is fetched. When the error takes the place of the whole screen (a crash, not found, no access, offline), render `ErrorPage` instead of the skeleton above: it fills the window, centers the message, scrolls and adds the safe area itself. Wrap the app in one `ErrorBoundary` inside `VirtariProvider`, and each navigator screen in one with `<ErrorPage fill="region">`. Build them before calling the screen done.

## Before reporting

Run `node src/virtari/ai/virtari-native-check.mjs` (or `check_code` with `platform: "react-native"` on the MCP server) until it reports no finding, then typecheck and tests. Look at the screen in light and dark, right-to-left, with the largest text size and with the keyboard open. Nothing may overlap, clip or sit under a system bar.
