import { render, screen } from "@virtari-packages/native-test";
import { glass } from "../../native-primitives/test/glassMode";
import { Input } from "../src";
import { Textarea } from "@virtari-packages/native-textarea";

test("in liquid glass an input and a textarea are one piece of glass each, and a disabled one is not", async () => {
  await render(<><Input accessibilityLabel="Name" /><Textarea accessibilityLabel="Note" /><Input accessibilityLabel="Off" disabled /></>, glass);
  expect(screen.getAllByTestId("glass-control")).toHaveLength(2);
});

test("another mode draws no glass", async () => {
  await render(<Input accessibilityLabel="Name" />, { motion: "full" });
  expect(screen.queryByTestId("glass-control")).toBeNull();
});
