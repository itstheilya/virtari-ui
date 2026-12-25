import { render, screen } from "@virtari-packages/native-test";
import { glass } from "../../native-primitives/test/glassMode";
import { StyleSheet } from "react-native";
import { Input, PasswordStrengthMeter, analyzePasswordStrength } from "../src";
import { Textarea } from "@virtari-packages/native-textarea";

test("in liquid glass an input and a textarea are one piece of glass each, and a disabled one is not", async () => {
  await render(<><Input accessibilityLabel="Name" /><Textarea accessibilityLabel="Note" /><Input accessibilityLabel="Off" disabled /></>, glass);
  expect(screen.getAllByTestId("glass-control")).toHaveLength(2);
});

test("another mode draws no glass", async () => {
  await render(<Input accessibilityLabel="Name" />, { motion: "full" });
  expect(screen.queryByTestId("glass-control")).toBeNull();
});

test("the box of password requirements stays a box where fields are capsules", async () => {
  const capsules = { ...glass.surfaceStyle, radius: { input: 9999, control: 24 } };
  await render(<PasswordStrengthMeter testID="meter" analysis={analyzePasswordStrength("abc", { standard: "standard" })} showRequirements />, { motion: "full", surfaceStyle: capsules });
  expect(StyleSheet.flatten(screen.getByTestId("meter").props.style).borderRadius).toBe(24);
});
