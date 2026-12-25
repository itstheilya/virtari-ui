import { AccessibilityInfo } from "react-native";
import { render, screen } from "@virtari-packages/native-test";
import { Progress } from "../src";

test("reports the value against max and keeps it in range", async () => {
  const view = await render(<Progress accessibilityLabel="Storage" value={5} max={20} showLabel />);
  const bar = () => screen.getByRole("progressbar", { name: "Storage" });
  expect(bar().props.accessibilityValue).toEqual({ min: 0, max: 20, now: 5, text: "25%" });
  expect(screen.getByText("25%", { includeHiddenElements: true })).toBeTruthy();
  await view.rerender(<Progress accessibilityLabel="Storage" value={90} max={20} />);
  expect(bar().props.accessibilityValue).toMatchObject({ now: 20, text: "100%" });
  expect(bar().props.accessibilityState).toEqual({ busy: false });
});

test.each(["linear", "circular"] as const)("%s without a value is busy and claims no number", async (shape) => {
  await render(<Progress accessibilityLabel="Connecting" shape={shape} showLabel />);
  const bar = screen.getByRole("progressbar", { name: "Connecting", busy: true });
  expect(bar.props.accessibilityValue).toBeUndefined();
  expect(screen.queryByText(/%/, { includeHiddenElements: true })).toBeNull();
});

test("own words are shown and read", async () => {
  await render(<Progress accessibilityLabel="Storage" value={12} max={20} showLabel getValueLabel={(now, max) => `${now} of ${max} GB`} />);
  expect(screen.getByRole("progressbar").props.accessibilityValue.text).toBe("12 of 20 GB");
  expect(screen.getByText("12 of 20 GB", { includeHiddenElements: true })).toBeTruthy();
});

test("warns without a name", async () => {
  const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  await render(<Progress value={1} />);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("accessibilityLabel"));
  warn.mockRestore();
});

test("only the end is announced", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
  announce.mockClear();
  const view = await render(<Progress accessibilityLabel="Upload" value={40} />);
  await view.rerender(<Progress accessibilityLabel="Upload" value={80} />);
  expect(announce).not.toHaveBeenCalled();
  await view.rerender(<Progress accessibilityLabel="Upload" value={100} />);
  expect(announce).toHaveBeenCalledTimes(1);
  expect(announce).toHaveBeenCalledWith("Upload, 100%");
});
