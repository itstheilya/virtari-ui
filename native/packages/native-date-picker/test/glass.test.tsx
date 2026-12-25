import { render, screen } from "@virtari-packages/native-test";
import { glass } from "../../native-primitives/test/glassMode";
import { DateField, DatePicker, TimeField } from "../src";

test("in liquid glass a date field, a time field and a picker's field are glass, and a ghost one is not", async () => {
  await render(<><DateField accessibilityLabel="Day" /><TimeField accessibilityLabel="Time" /><DatePicker accessibilityLabel="Due" /><DateField accessibilityLabel="Bare" appearance="ghost" /></>, glass);
  expect(screen.getAllByTestId("glass-control")).toHaveLength(3);
});

test("a disabled field and another mode draw no glass", async () => {
  await render(<DateField accessibilityLabel="Day" isDisabled />, glass);
  expect(screen.queryByTestId("glass-control")).toBeNull();
  await render(<DateField accessibilityLabel="Day" />, { motion: "full" });
  expect(screen.queryByTestId("glass-control")).toBeNull();
});
