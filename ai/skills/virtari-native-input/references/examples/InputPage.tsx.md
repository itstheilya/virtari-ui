# Original documentation page

Source ID: `native/apps/example/src/pages/InputPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconAt from "@tabler/icons-react-native/IconAt";
import IconLock from "@tabler/icons-react-native/IconLock";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import {
  Input, InputAddon, InputField, InputGroup, InputIcon, InputWrapper, PasswordInput, PasswordInputField, PasswordStrengthMeter,
  analyzePasswordStrength, type InputSize,
} from "@virtari-packages/native-input";
import { Demo, DemoRow } from "../Demo";

const SIZES: InputSize[] = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];

export function InputPage() {
  const theme = useTheme();
  const [query, setQuery] = useState("design tokens");
  const [handle, setHandle] = useState("ada lovelace");
  const [checked, setChecked] = useState(false);
  const bad = checked && /\s/.test(handle);
  const stack = { gap: theme.spacing.stackGap };
  return (
    <>
      <Demo title="Input" description="Text is never under 16 points on touch, whatever the size.">
        <View style={stack}>
          <Input placeholder="Placeholder" accessibilityLabel="Plain" />
          <Input defaultValue="With a value" accessibilityLabel="Filled" />
        </View>
      </Demo>
      <Demo title="Sizes">
        <View style={stack}>
          {SIZES.map((size) => <Input key={size} size={size} placeholder={size} accessibilityLabel={`Size ${size}`} />)}
        </View>
      </Demo>
      <Demo title="States">
        <View style={stack}>
          <Input invalid defaultValue="Invalid" accessibilityLabel="Invalid" />
          <Input disabled defaultValue="Disabled" accessibilityLabel="Disabled" />
          <Input readOnly defaultValue="Read only" accessibilityLabel="Read only" />
        </View>
      </Demo>
      <Demo title="Types" description="One word sets the keyboard, capitalisation, correction and autofill.">
        <View style={stack}>
          <Input type="email" placeholder="email" accessibilityLabel="Email" />
          <Input type="tel" placeholder="tel" accessibilityLabel="Phone" />
          <Input type="decimal" placeholder="decimal" accessibilityLabel="Amount" />
          <Input type="one-time-code" placeholder="one-time-code" accessibilityLabel="Code" />
        </View>
      </Demo>
      <Demo title="Icons and addons" description="Icons and welded text share the input's frame. A press anywhere on the frame focuses the input.">
        <View style={stack}>
          <InputWrapper>
            <InputIcon><Icon icon={IconAt} /></InputIcon>
            <Input type="username" placeholder="username" accessibilityLabel="Username" />
          </InputWrapper>
          <InputWrapper>
            <Input placeholder="Icon at the end" accessibilityLabel="Locked field" />
            <InputIcon><Icon icon={IconLock} /></InputIcon>
          </InputWrapper>
          <InputGroup>
            <InputAddon>https://</InputAddon>
            <Input type="url" placeholder="example.com" accessibilityLabel="Website" />
          </InputGroup>
          <InputGroup>
            <InputAddon>$</InputAddon>
            <Input type="decimal" placeholder="0.00" accessibilityLabel="Price" />
            <InputAddon side="end">USD</InputAddon>
          </InputGroup>
        </View>
      </Demo>
      <Demo title="InputField" description="Label, helper text, error and counter in one. The clear button buds in while there is text.">
        <View style={{ gap: theme.spacing.slotGap }}>
          <InputField
            label="Search"
            type="search"
            clearable
            clearLabel="Clear search"
            value={query}
            onChangeText={setQuery}
            leftSection={<InputIcon><Icon icon={IconSearch} /></InputIcon>}
          />
          <InputField
            label="Handle"
            description="Letters, numbers and dashes."
            error={bad ? "A handle cannot contain spaces." : undefined}
            required
            showCounter
            maxLength={24}
            value={handle}
            onChangeText={setHandle}
            autoCapitalize="none"
          />
          <DemoRow>
            <Button variant="soft" onPress={() => setChecked(true)}>Check handle</Button>
            <Button variant="ghost" onPress={() => setChecked(false)}>Reset</Button>
          </DemoRow>
        </View>
      </Demo>
      <Demo title="PasswordInput" description="For signing in, turn the meter off.">
        <View style={stack}>
          <PasswordInput showStrengthMeter={false} placeholder="Password" accessibilityLabel="Password" />
          <PasswordInput defaultRevealed defaultValue="shown-by-default" showStrengthMeter={false} accessibilityLabel="Revealed password" />
        </View>
      </Demo>
      <Demo title="Choosing a password" description="The bar, the rules and one line of advice follow what is typed.">
        <PasswordInputField
          label="New password"
          description="Use a phrase you can remember."
          required
          defaultValue="correct-horse"
          showRequirements
          showFeedback
          strengthStandard="strict"
          requirementsLabel="Your password needs"
        />
      </Demo>
      <Demo title="PasswordStrengthMeter" description="The meter alone, for each level.">
        <View style={{ gap: theme.spacing.slotGap }}>
          {["", "abc", "Summer2024", "Summer-2024-x", "plum-Trombone-41-kettle"].map((value) => (
            <PasswordStrengthMeter key={value} analysis={analyzePasswordStrength(value, { standard: "standard" })} />
          ))}
        </View>
      </Demo>
    </>
  );
}

```
