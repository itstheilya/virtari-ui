import { render, screen } from "@virtari-packages/native-test";
import { glass } from "../../native-primitives/test/glassMode";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src";

const select = (appearance: "soft" | "outline" | "ghost" | "filled", disabled = false) => (
  <Select disabled={disabled}>
    <SelectTrigger accessibilityLabel="Plan" appearance={appearance}><SelectValue placeholder="Choose" /></SelectTrigger>
    <SelectContent><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

test.each([["soft", 1], ["outline", 1], ["filled", 1], ["ghost", 0]] as const)("in liquid glass a %s trigger has %i glass", async (appearance, count) => {
  await render(select(appearance), glass);
  expect(screen.queryAllByTestId("glass-control")).toHaveLength(count);
});

test("a disabled trigger and another mode draw no glass", async () => {
  await render(select("soft", true), glass);
  expect(screen.queryByTestId("glass-control")).toBeNull();
  await render(select("soft"), { motion: "full" });
  expect(screen.queryByTestId("glass-control")).toBeNull();
});
