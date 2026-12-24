# Original documentation page

Source ID: `native/apps/example/src/pages/NumberInputPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Field } from "@virtari-packages/native-fieldset";
import { useTheme } from "@virtari-packages/native-core";
import { NumberInput, type NumberInputSize } from "@virtari-packages/native-number-input";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const SIZES: NumberInputSize[] = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
const guests = (count: number) => `${count} ${count === 1 ? "guest" : "guests"}`;

export function NumberInputPage() {
  const theme = useTheme();
  const [count, setCount] = useState<number | undefined>(2);
  const [budget, setBudget] = useState<number | undefined>(120);
  const over = budget !== undefined && budget > 500;
  return (
    <>
      <Demo title="Booking" description="Hold a button to keep counting. It speeds up.">
        <Field label="Guests" description={count === undefined ? "How many people are coming?" : `Table for ${guests(count)}`}>
          <NumberInput testID="guests" value={count} onChange={setCount} min={1} max={20} precision={0} formatValue={guests} />
        </Field>
      </Demo>
      <Demo title="Drag to change" description="With scrub, pull the number sideways. Tap it to type.">
        <Field label="Opacity" description="0 to 100 percent">
          <NumberInput testID="scrub" scrub defaultValue={50} min={0} max={100} precision={0} />
        </Field>
      </Demo>
      <Demo title="Steppers">
        <NumberInput accessibilityLabel="Inline" defaultValue={8} />
        <NumberInput accessibilityLabel="End" stepper="end" defaultValue={8} />
      </Demo>
      <Demo title="Digits" description="Persian, Arabic and Latin digits can all be typed. locale decides what is shown.">
        <NumberInput accessibilityLabel="Persian" locale="fa" defaultValue={12.5} step={0.5} precision={1} min={0} />
        <NumberInput accessibilityLabel="German" locale="de" defaultValue={12.5} step={0.5} precision={1} min={0} />
      </Demo>
      <Demo title="Sizes">
        <View style={{ gap: theme.spacing.stackGap }}>
          {SIZES.map((size) => <NumberInput key={size} accessibilityLabel={size} size={size} defaultValue={10} />)}
        </View>
      </Demo>
      <Demo title="States">
        <Field label="Monthly budget" description="Try more than 500" error={over ? "Keep it at 500 or less" : undefined}>
          <NumberInput testID="budget" value={budget} onChange={setBudget} step={100} min={0} />
        </Field>
        <Field label="Disabled" disabled><NumberInput defaultValue={3} /></Field>
        <Field label="Read only" readOnly><NumberInput defaultValue={3} /></Field>
        <NumberInput accessibilityLabel="Empty" placeholder="Amount" />
        <Text size="2" tone="muted">Leaving the field brings the number back into its range.</Text>
      </Demo>
    </>
  );
}

```
