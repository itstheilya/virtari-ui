import { AccessibilityInfo, Platform } from "react-native";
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

test("iOS is told that work began, Android hears the live region", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions").mockImplementation(() => undefined);
  announce.mockClear();
  const os = Platform.OS;
  Platform.OS = "android";
  await render(<Spinner label="Saving" />);
  expect(screen.getByRole("progressbar", { name: "Saving" }).props.accessibilityLiveRegion).toBe("polite");
  expect(announce).not.toHaveBeenCalled();
  Platform.OS = "ios";
  await render(<Spinner label="Sending" />);
  await render(<Spinner label="" />);
  expect(announce.mock.calls).toEqual([["Sending", { queue: true }]]);
  Platform.OS = os;
});
