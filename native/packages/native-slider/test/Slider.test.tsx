import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Slider } from "../src";
import { nearest, room, snap } from "../src/values";

const act = (name: string, actionName: string) => fireEvent(screen.getByLabelText(name), "accessibilityAction", { nativeEvent: { actionName } });

test("a screen reader raises and lowers it, and hears the value in words", async () => {
  const onValueChange = jest.fn(), onValueCommit = jest.fn();
  await render(<Slider accessibilityLabel="Volume" defaultValue={[40]} step={5} onValueChange={onValueChange} onValueCommit={onValueCommit} getValueText={(v) => `${v} percent`} />);
  const thumb = screen.getByRole("adjustable", { name: "Volume" });
  expect(thumb).toHaveAccessibilityValue({ min: 0, max: 100, now: 40, text: "40 percent" });
  await act("Volume", "increment");
  expect(onValueChange).toHaveBeenLastCalledWith([45]);
  expect(onValueCommit).toHaveBeenLastCalledWith([45]);
  await act("Volume", "decrement");
  await act("Volume", "decrement");
  expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({ now: 35, text: "35 percent" });
});

test("range thumbs have their own names and never cross", async () => {
  await render(<Slider accessibilityLabel="Price" defaultValue={[48, 50]} minStepsBetweenThumbs={1} />);
  await act("Price, Minimum", "increment");
  await act("Price, Minimum", "increment");
  expect(screen.getByLabelText("Price, Minimum")).toHaveAccessibilityValue({ now: 49 });
  expect(screen.getByLabelText("Price, Maximum")).toHaveAccessibilityValue({ now: 50 });
});

test("it stops at its ends and does not commit when nothing changed", async () => {
  const onValueCommit = jest.fn();
  await render(<Slider accessibilityLabel="Volume" defaultValue={[100]} onValueCommit={onValueCommit} />);
  await act("Volume", "increment");
  expect(onValueCommit).not.toHaveBeenCalled();
});

test("disabled offers no actions", async () => {
  const onValueChange = jest.fn();
  await render(<Slider accessibilityLabel="Volume" disabled onValueChange={onValueChange} />);
  expect(screen.getByRole("adjustable", { disabled: true }).props.accessibilityActions).toBeUndefined();
  await act("Volume", "increment");
  expect(onValueChange).not.toHaveBeenCalled();
});

test("values land on steps without rounding noise", () => {
  const scale = { min: 0, max: 1, step: 0.1, minGap: 0.1 };
  expect(snap(0.31, scale)).toBe(0.3);
  expect(snap(9, scale)).toBe(1);
  expect(snap(1.5e-7, { min: 0, max: 1e-6, step: 1e-7, minGap: 0 })).toBeCloseTo(2e-7, 12);
  expect(room([0.2, 0.5], 0, scale)).toEqual([0, 0.4]);
  expect(nearest([1, 1], 0.9)).toBe(0);
  expect(nearest([0, 0], 0.1)).toBe(1);
});
