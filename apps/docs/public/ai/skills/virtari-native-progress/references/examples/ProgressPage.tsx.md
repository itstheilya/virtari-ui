# Original documentation page

Source ID: `native/apps/example/src/pages/ProgressPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Button } from "@virtari-packages/native-button";
import { Progress, type ProgressColor, type ProgressSize } from "@virtari-packages/native-progress";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const SIZES: ProgressSize[] = ["xs", "sm", "md", "lg", "xl"];
const COLORS: ProgressColor[] = ["primary", "success", "warning", "danger", "info", "accent", "contrast"];

export function ProgressPage() {
  const [value, setValue] = useState(35);
  return (
    <>
      <Demo title="Live value">
        <Text size="2" weight="medium">Uploading photos</Text>
        <Progress accessibilityLabel="Uploading photos" value={value} showLabel />
        <DemoRow>
          <Progress accessibilityLabel="Uploading photos" value={value} shape="circular" size="lg" showLabel />
          <Button size="sm" variant="soft" onPress={() => setValue(Math.max(0, value - 25))}>Less</Button>
          <Button size="sm" variant="soft" onPress={() => setValue(Math.min(100, value + 25))}>More</Button>
        </DemoRow>
      </Demo>
      <Demo title="Unknown length">
        <Progress accessibilityLabel="Connecting" />
        <DemoRow>{SIZES.map((size) => <Progress key={size} accessibilityLabel="Connecting" shape="circular" size={size} />)}</DemoRow>
      </Demo>
      <Demo title="Sizes">
        {SIZES.map((size) => <Progress key={size} accessibilityLabel={size} size={size} value={60} />)}
        <DemoRow>{SIZES.map((size) => <Progress key={size} accessibilityLabel={size} shape="circular" size={size} value={72} showLabel />)}</DemoRow>
      </Demo>
      <Demo title="Colors">
        {COLORS.map((color, i) => <Progress key={color} accessibilityLabel={color} color={color} value={30 + i * 10} />)}
        {/* virtari-allow VDN001: shows that a custom color is accepted */}
        <Progress accessibilityLabel="Custom" color="#8b5cf6" value={55} />
      </Demo>
      <Demo title="Striped and gradient">
        <Progress accessibilityLabel="Striped" variant="striped" size="lg" value={65} />
        <Progress accessibilityLabel="Gradient" variant="gradient" size="lg" value={65} color="accent" />
        <DemoRow><Progress accessibilityLabel="Gradient" shape="circular" variant="gradient" size="lg" value={80} /></DemoRow>
      </Demo>
      <Demo title="Pulse and glow">
        <Progress accessibilityLabel="Pulse" animated value={45} />
        <Progress accessibilityLabel="Glow" animated="glow" value={45} color="success" />
      </Demo>
      <Demo title="Own words">
        <Progress accessibilityLabel="Storage" value={12} max={20} showLabel getValueLabel={(used, max) => `${used} of ${max} GB`} color="info" />
      </Demo>
    </>
  );
}

```
