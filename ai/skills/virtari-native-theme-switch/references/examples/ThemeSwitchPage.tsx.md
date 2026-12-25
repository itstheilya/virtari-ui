# Original documentation page

Source ID: `native/apps/example/src/pages/ThemeSwitchPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useContext } from "react";
import { View } from "react-native";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { Text } from "@virtari-packages/native-text";
import { ThemeSwitch, type ThemeSwitchLook } from "@virtari-packages/native-theme-switch";
import { useThemeTransition, type ThemeTransitionEffect } from "@virtari-packages/native-theme-transition";
import { AppThemeContext } from "../appTheme";
import { Demo, DemoRow } from "../Demo";

const LOOKS: { look: ThemeSwitchLook; name: string; effect: ThemeTransitionEffect }[] = [
  { look: "sky", name: "Sky", effect: "water" },
  { look: "liquid", name: "Liquid", effect: "wave" },
  { look: "dial", name: "Dial", effect: "blinds" },
  { look: "pill", name: "Pill", effect: "circle" },
  { look: "morph", name: "Morph", effect: "ripple" },
  { look: "eclipse", name: "Eclipse", effect: "circle" },
  { look: "horizon", name: "Horizon", effect: "wave" },
  { look: "bulb", name: "Bulb", effect: "droplet" },
  { look: "coin", name: "Coin", effect: "drip" },
];

export function ThemeSwitchPage() {
  const theme = useTheme();
  const { dark, setDark } = useContext(AppThemeContext);
  const start = useThemeTransition();
  return (
    <>
      <Demo title="Looks" description="Each one also shows a screen transition on a phone.">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.stackGap }}>
          {LOOKS.map(({ look, name, effect }) => (
            <Surface key={look} radius={theme.radius.card} style={{ flexGrow: 1, flexBasis: "40%", alignItems: "center", gap: theme.spacing.clusterGap, padding: theme.space[4] }}>
              <ThemeSwitch look={look} checked={dark} onCheckedChange={setDark} transition={(update, options) => start(update, { ...options, effect })} accessibilityLabel={`Dark mode, ${name}`} />
              <Text size="2" tone="muted">{name}</Text>
            </Surface>
          ))}
        </View>
      </Demo>
      <Demo title="Sizes">
        {(["sm", "md", "lg"] as const).map((size) => (
          <DemoRow key={size}>{(["sky", "pill", "morph", "coin"] as const).map((look) => <ThemeSwitch key={look} look={look} size={size} checked={dark} onCheckedChange={setDark} accessibilityLabel={`Dark mode, ${look} ${size}`} />)}</DemoRow>
        ))}
      </Demo>
      <Demo title="Disabled">
        <DemoRow><ThemeSwitch look="sky" disabled accessibilityLabel="Dark mode, disabled" /><ThemeSwitch disabled defaultChecked accessibilityLabel="Dark mode, disabled and on" /></DemoRow>
      </Demo>
    </>
  );
}

```
