# Original documentation page

Source ID: `native/apps/example/src/pages/TextPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { Stack } from "@virtari-packages/native-layout";
import { Text, type TextSize, type TextTone, type TextWeight } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const SIZES: TextSize[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const TONES: TextTone[] = ["default", "muted", "subtle", "primary", "success", "warning", "danger", "info"];
const WEIGHTS: TextWeight[] = ["normal", "medium", "semibold", "bold"];

export function TextPage() {
  return (
    <>
      <Demo title="Sizes" description="Size 3 is the default, 16 points.">
        <Stack gap="xs">{SIZES.map((size) => <Text key={size} size={size}>{`Size ${size}`}</Text>)}</Stack>
      </Demo>
      <Demo title="Tones">
        <Stack gap="xs">{TONES.map((tone) => <Text key={tone} tone={tone}>{tone}</Text>)}</Stack>
      </Demo>
      <Demo title="Weights">
        <Stack gap="xs">{WEIGHTS.map((weight) => <Text key={weight} weight={weight}>{weight}</Text>)}</Stack>
      </Demo>
      <Demo title="One line or many" description="Text wraps by itself. Truncate keeps one line.">
        <Stack gap="sm">
          <Text leading="relaxed">Use a relaxed leading for a longer paragraph, so the eye finds the start of the next line.</Text>
          <Text truncate>A name that is too long for its row ends in an ellipsis and keeps the row one line high.</Text>
        </Stack>
      </Demo>
    </>
  );
}

```
