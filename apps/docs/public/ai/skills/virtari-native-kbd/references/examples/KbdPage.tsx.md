# Original documentation page

Source ID: `native/apps/example/src/pages/KbdPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Kbd, KbdShortcut } from "@virtari-packages/native-kbd";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const ACTIONS = [["Search", "mod+k"], ["New note", "mod+shift+n"], ["Close", "escape"]] as const;

export function KbdPage() {
  const theme = useTheme();
  return (
    <>
      <Demo title="Keys"><DemoRow><Kbd>A</Kbd><Kbd>Esc</Kbd><Kbd>⌘</Kbd><Kbd>Space</Kbd></DemoRow></Demo>
      <Demo title="Shortcuts" description="Signs follow the platform.">
        <View style={{ gap: theme.spacing.stackGap }}>
          {ACTIONS.map(([name, combo]) => (
            <View key={name} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Text>{name}</Text><KbdShortcut combo={combo} /></View>
          ))}
        </View>
      </Demo>
      <Demo title="A known platform"><DemoRow><KbdShortcut combo="mod+alt+up" platform="mac" /><KbdShortcut combo="mod+alt+up" platform="other" /></DemoRow></Demo>
    </>
  );
}

```
