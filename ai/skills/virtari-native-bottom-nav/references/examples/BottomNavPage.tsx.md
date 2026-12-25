# Original documentation page

Source ID: `native/apps/example/src/pages/BottomNavPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { ScrollView, View } from "react-native";
import IconBell from "@tabler/icons-react-native/IconBell";
import IconHome from "@tabler/icons-react-native/IconHome";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import IconUser from "@tabler/icons-react-native/IconUser";
import { BottomNav, BottomNavFab, BottomNavItem, useAutoHide, useBottomNavLayout, type BottomNavProps, type BottomNavVariant } from "@virtari-packages/native-bottom-nav";
import { CornerInside, innerRadius, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const VARIANTS: BottomNavVariant[] = ["material", "underline", "floating", "ios"];

function Bar({ name, fab = false, ...props }: BottomNavProps & { name: string; fab?: boolean }) {
  const [path, setPath] = useState("/home");
  return (
    <BottomNav testID={`nav-${name}`} accessibilityLabel={name} currentPath={path} safeArea={false} layout="bar" {...props}>
      <BottomNavItem href="/home" label="Home" icon={<Icon icon={IconHome} />} onPress={() => setPath("/home")} />
      <BottomNavItem href="/search" label="Search" icon={<Icon icon={IconSearch} />} onPress={() => setPath("/search")} />
      {fab ? <BottomNavFab label="New post" icon={<Icon icon={IconPlus} />} /> : null}
      <BottomNavItem href="/alerts" label="Alerts" badge={3} icon={<Icon icon={IconBell} />} onPress={() => setPath("/alerts")} />
      <BottomNavItem href="/me" label="Profile" badge icon={<Icon icon={IconUser} />} onPress={() => setPath("/me")} />
    </BottomNav>
  );
}

/** A small screen with content behind the bar, so glass has something to blur. */
function Phone() {
  const theme = useTheme();
  const { hidden, onScroll } = useAutoHide();
  const rail = useBottomNavLayout() === "rail";
  const tints = [theme.color.chart1, theme.color.chart3, theme.color.chart2, theme.color.chart4, theme.color.chart5, theme.color.chart6, theme.color.chart8, theme.color.chart7];
  return (
    // virtari-allow VDN003: a phone-shaped sample frame
    <View style={{ height: 360, borderRadius: theme.radius.card, overflow: "hidden", backgroundColor: theme.surface.canvas, borderWidth: 1, borderColor: theme.color.borderMuted }}>
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: theme.space[3], gap: theme.space[3], ...(rail ? { paddingStart: theme.space[32] } : { paddingBottom: theme.space[24] }) }}>
        {tints.map((tint, index) => (
          <View key={tint} style={{ minHeight: theme.size["3xl"], borderRadius: innerRadius(theme.radius.card, theme.space[3] + 1, theme.radius.xs), backgroundColor: tint, justifyContent: "center", paddingHorizontal: theme.space[4] }}>
            <Text weight="semibold" style={{ color: theme.color.white }}>{`Story ${index + 1}`}</Text>
          </View>
        ))}
      </ScrollView>
      <CornerInside outer={theme.radius.card} gap={theme.space[3] + 1}>
        <Bar name="phone" variant="floating" layout="auto" hidden={hidden} />
      </CornerInside>
    </View>
  );
}

export function BottomNavPage() {
  const theme = useTheme();
  return (
    <>
      <Demo title="Over content" description="Scroll down and the bar slides away; scroll up and it returns. Pick the capsule up and drop it on another item. Try the glass surface styles.">
        <Phone />
      </Demo>
      <Demo title="Variants" description="material, underline and floating carry a mark you can drag. ios marks the item with color and weight.">
        <View style={{ gap: theme.space[5] }}>
          {VARIANTS.map((variant) => <Bar key={variant} name={variant} variant={variant} position="static" />)}
        </View>
      </Demo>
      <Demo title="Rail and low bar" description="By itself it is a rail down the start edge from 600 points wide, and a low bar with labels beside the icons in a window under 480 points high. layout sets one by hand.">
        <View style={{ gap: theme.space[5] }}>
          <View style={{ minHeight: theme.layout.containerWidthXs, flexDirection: "row", borderRadius: theme.radius.card, overflow: "hidden", borderWidth: 1, borderColor: theme.color.borderMuted }}>
            <Bar name="rail" layout="rail" position="static" fab />
            <View style={{ flex: 1, padding: theme.spacing.slotGap }}><Text tone="muted">The page sits beside the rail.</Text></View>
          </View>
          <Bar name="compact" layout="compact" position="static" />
          <Bar name="compact-floating" layout="compact" variant="floating" position="static" />
        </View>
      </Demo>
      <Demo title="With an action">
        <View style={{ paddingTop: theme.space[6] }}>
          <Bar name="fab" position="static" elevated fab />
        </View>
      </Demo>
      <Demo title="Sizes">
        <View style={{ gap: theme.space[5] }}>
          <Bar name="sm" size="sm" position="static" />
          <Bar name="lg" size="lg" position="static" />
        </View>
      </Demo>
      <Demo title="Icons only, and a disabled item">
        <BottomNav position="static" layout="bar" safeArea={false} accessibilityLabel="Icons">
          <BottomNavItem active accessibilityLabel="Home" icon={<Icon icon={IconHome} />} />
          <BottomNavItem accessibilityLabel="Search" icon={<Icon icon={IconSearch} />} />
          <BottomNavItem accessibilityLabel="Alerts" disabled icon={<Icon icon={IconBell} />} />
        </BottomNav>
      </Demo>
    </>
  );
}

```
