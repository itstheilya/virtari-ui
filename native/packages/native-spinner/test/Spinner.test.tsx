import { render, screen } from "@virtari-packages/native-test";
import { Spinner, type SpinnerVariant } from "../src";

test.each<SpinnerVariant>(["ring", "segments", "dots", "bars", "ripple", "orbit"])("%s is announced as busy with its label", async (variant) => {
  await render(<Spinner variant={variant} label="Lädt" />);
  expect(screen.getByRole("progressbar", { name: "Lädt", busy: true })).toBeTruthy();
});

test("an empty label hides it", async () => {
  await render(<Spinner label="" />);
  expect(screen.queryByRole("progressbar")).toBeNull();
});
