# Original documentation page

Source ID: `native/apps/example/src/pages/SegmentedControlPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconLayoutGrid from "@tabler/icons-react-native/IconLayoutGrid";
import IconLayoutList from "@tabler/icons-react-native/IconLayoutList";
import IconMap from "@tabler/icons-react-native/IconMap";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { SegmentedControl, SegmentedControlItem, type SegmentedControlSize } from "@virtari-packages/native-segmented-control";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const SIZES: SegmentedControlSize[] = ["sm", "md", "lg"];

export function SegmentedControlPage() {
  const theme = useTheme();
  const [view, setView] = useState("list");
  const [range, setRange] = useState("week");
  return (
    <>
      <Demo title="View switch" description="Tap a segment, or pick the selection up and drag it.">
        <SegmentedControl testID="seg-view" accessibilityLabel="View" value={view} onValueChange={setView}>
          <SegmentedControlItem value="list" icon={<Icon icon={IconLayoutList} />}>List</SegmentedControlItem>
          <SegmentedControlItem value="grid" icon={<Icon icon={IconLayoutGrid} />}>Grid</SegmentedControlItem>
          <SegmentedControlItem value="map" icon={<Icon icon={IconMap} />}>Map</SegmentedControlItem>
        </SegmentedControl>
        <Text size="2" tone="muted" testID="seg-view-value">{`Showing the ${view}`}</Text>
      </Demo>
      <Demo title="Full width">
        <SegmentedControl testID="seg-range" accessibilityLabel="Range" fullWidth value={range} onValueChange={setRange}>
          <SegmentedControlItem value="day">Day</SegmentedControlItem>
          <SegmentedControlItem value="week">Week</SegmentedControlItem>
          <SegmentedControlItem value="month">Month</SegmentedControlItem>
          <SegmentedControlItem value="year">Year</SegmentedControlItem>
        </SegmentedControl>
      </Demo>
      <Demo title="Sizes">
        <View style={{ gap: theme.spacing.stackGap }}>
          {SIZES.map((size) => (
            <SegmentedControl key={size} size={size} accessibilityLabel={size} defaultValue="a">
              <SegmentedControlItem value="a">{size}</SegmentedControlItem>
              <SegmentedControlItem value="b">Second</SegmentedControlItem>
              <SegmentedControlItem value="c">Third</SegmentedControlItem>
            </SegmentedControl>
          ))}
        </View>
      </Demo>
      <Demo title="One item disabled">
        <SegmentedControl accessibilityLabel="One disabled" defaultValue="a">
          <SegmentedControlItem value="a">Monthly</SegmentedControlItem>
          <SegmentedControlItem value="b">Yearly</SegmentedControlItem>
          <SegmentedControlItem value="c" disabled>Lifetime</SegmentedControlItem>
        </SegmentedControl>
      </Demo>
      <Demo title="Disabled">
        <SegmentedControl accessibilityLabel="Disabled" defaultValue="a" disabled>
          <SegmentedControlItem value="a">Disabled</SegmentedControlItem>
          <SegmentedControlItem value="b">Control</SegmentedControlItem>
        </SegmentedControl>
      </Demo>
      <Demo title="Read only">
        <SegmentedControl accessibilityLabel="Read only" defaultValue="b" readOnly>
          <SegmentedControlItem value="a">Read</SegmentedControlItem>
          <SegmentedControlItem value="b">Only</SegmentedControlItem>
        </SegmentedControl>
      </Demo>
      <Demo title="Vertical">
        <SegmentedControl testID="seg-vertical" accessibilityLabel="Density" orientation="vertical" defaultValue="cozy">
          <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
          <SegmentedControlItem value="cozy">Cozy</SegmentedControlItem>
          <SegmentedControlItem value="roomy">Roomy</SegmentedControlItem>
        </SegmentedControl>
      </Demo>
    </>
  );
}

```
