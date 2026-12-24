# Original documentation page

Source ID: `native/apps/example/src/pages/RadioGroupPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconLock from "@tabler/icons-react-native/IconLock";
import IconWorld from "@tabler/icons-react-native/IconWorld";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { PillRadio, PillRadioItem, RadioCard, RadioField, RadioGroup, RadioGroupItem, SegmentedRadio, SegmentedRadioItem } from "@virtari-packages/native-radio-group";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

export function RadioGroupPage() {
  const theme = useTheme();
  const [range, setRange] = useState("week");
  const [plan, setPlan] = useState<string | null>(null);
  return (
    <>
      <Demo title="Segmented" description="Tap a segment, or pick the tile up and drag it.">
        <SegmentedRadio accessibilityLabel="Range" value={range} onValueChange={setRange}>
          <SegmentedRadioItem value="day">Day</SegmentedRadioItem>
          <SegmentedRadioItem value="week">Week</SegmentedRadioItem>
          <SegmentedRadioItem value="month">Month</SegmentedRadioItem>
          <SegmentedRadioItem value="year">Year</SegmentedRadioItem>
        </SegmentedRadio>
        <Text size="2" tone="muted" testID="range">{`Showing one ${range}`}</Text>
        <SegmentedRadio size="sm" accessibilityLabel="Small" defaultValue="a"><SegmentedRadioItem value="a">Small</SegmentedRadioItem><SegmentedRadioItem value="b">Choice</SegmentedRadioItem></SegmentedRadio>
        <SegmentedRadio size="lg" error accessibilityLabel="Error" defaultValue="a"><SegmentedRadioItem value="a">Large</SegmentedRadioItem><SegmentedRadioItem value="b">Error</SegmentedRadioItem></SegmentedRadio>
        <SegmentedRadio disabled accessibilityLabel="Disabled" defaultValue="a"><SegmentedRadioItem value="a">Disabled</SegmentedRadioItem><SegmentedRadioItem value="b">Off</SegmentedRadioItem></SegmentedRadio>
        <SegmentedRadio orientation="vertical" accessibilityLabel="Vertical" defaultValue="b"><SegmentedRadioItem value="a">Top</SegmentedRadioItem><SegmentedRadioItem value="b">Middle</SegmentedRadioItem><SegmentedRadioItem value="c">Bottom</SegmentedRadioItem></SegmentedRadio>
      </Demo>
      <Demo title="Fields">
        <RadioGroup label="Who can comment" description="You can change this later." defaultValue="team">
          <RadioField value="all" label="Anyone with the link" description="No account needed." />
          <RadioField value="team" label="My team" />
          <RadioField value="none" label="Nobody" />
          <RadioField value="guests" label="Guests" description="Not on your plan." disabled />
        </RadioGroup>
        <RadioGroup accessibilityLabel="Sizes" orientation="horizontal" defaultValue="md">
          {(["sm", "md", "lg"] as const).map((size) => <RadioGroupItem key={size} value={size} size={size} accessibilityLabel={size} />)}
          <RadioGroupItem value="error" error accessibilityLabel="Error" />
        </RadioGroup>
      </Demo>
      <Demo title="Cards">
        <RadioGroup label="Plan" required value={plan} onValueChange={setPlan} error={plan ? undefined : "Choose a plan to go on."}>
          <RadioCard value="free" label="Free" description="Up to three projects." trailing="€0" />
          <RadioCard value="pro" label="Pro" description="Unlimited projects and version history." trailing="€9" badge="Most popular" />
        </RadioGroup>
        <RadioGroup accessibilityLabel="Visibility" defaultValue="private">
          <View style={{ flexDirection: "row", gap: theme.spacing.stackGap }}>
            <RadioCard style={{ flex: 1 }} value="private" label="Private" description="Only you" icon={<Icon icon={IconLock} />} />
            <RadioCard style={{ flex: 1 }} value="public" label="Public" description="Everyone" icon={<Icon icon={IconWorld} />} />
          </View>
        </RadioGroup>
      </Demo>
      <Demo title="Pills">
        <PillRadio accessibilityLabel="Sort" defaultValue="new">
          <PillRadioItem value="new">Newest</PillRadioItem>
          <PillRadioItem value="old">Oldest</PillRadioItem>
          <PillRadioItem value="name">Name</PillRadioItem>
        </PillRadio>
      </Demo>
    </>
  );
}

```
