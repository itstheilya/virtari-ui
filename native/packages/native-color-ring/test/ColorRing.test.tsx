import { Text } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { ColorRing, hueColor } from "../src";
import { dropPath } from "../src/drawing";
import { between, stepTurn, thrown, trace, turnAt, whole, type Trail } from "../src/turn";

const act = (name: string, actionName: string) => fireEvent(screen.getByLabelText(name), "accessibilityAction", { nativeEvent: { actionName } });
const layout = (testID: string, width: number) => fireEvent(screen.getByTestId(testID), "layout", { nativeEvent: { layout: { x: 0, y: 0, width, height: width } } });

test("a screen reader turns it past 359, and hears the degree in words", async () => {
  const onValueChange = jest.fn(), onValueCommit = jest.fn();
  await render(<ColorRing label="Accent" defaultValue={355} onValueChange={onValueChange} onValueCommit={onValueCommit} formatValue={(hue) => `${hue} degrees`} />);
  expect(screen.getByRole("adjustable", { name: "Accent" })).toHaveAccessibilityValue({ min: 0, max: 359, now: 355, text: "355 degrees" });
  await act("Accent", "increment");
  expect(onValueChange).toHaveBeenLastCalledWith(5);
  expect(onValueCommit).toHaveBeenCalledTimes(1);
  await act("Accent", "decrement");
  expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({ now: 355 });
});

test("a controlled ring shows what the consumer holds, and a new value is not reported back", async () => {
  const onValueChange = jest.fn();
  const view = await render(<ColorRing label="Accent" value={10} onValueChange={onValueChange} />);
  await view.rerender(<ColorRing label="Accent" value={200} onValueChange={onValueChange} />);
  expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({ now: 200 });
  expect(onValueChange).not.toHaveBeenCalled();
});

test("disabled and read-only offer no actions", async () => {
  const onValueChange = jest.fn();
  const view = await render(<ColorRing label="Accent" disabled onValueChange={onValueChange} />);
  expect(screen.getByRole("adjustable", { disabled: true }).props.accessibilityActions).toBeUndefined();
  await act("Accent", "increment");
  await view.rerender(<ColorRing label="Accent" readOnly onValueChange={onValueChange} />);
  await act("Accent", "increment");
  expect(onValueChange).not.toHaveBeenCalled();
});

test("the middle shows the degree and the label, or what it is given", async () => {
  const view = await render(<ColorRing testID="ring" label="Accent" defaultValue={42} />);
  await layout("ring", 256);
  expect(screen.getByText("42°", { includeHiddenElements: true })).toBeTruthy();
  await view.rerender(<ColorRing testID="ring" label="Accent" defaultValue={42}>{(hue) => <Text>{hueColor(hue)}</Text>}</ColorRing>);
  expect(screen.getByText(hueColor(42))).toBeTruthy();
});

test("the bead comes to rest, takes the short way round and forgets the turns it made", () => {
  expect(between(350, 10)).toBe(20);
  expect(between(10, 350)).toBe(-20);
  let state = { ...turnAt(350), aim: 370 }, resting = false, frames = 0;
  while (!resting && frames++ < 600) ({ state, resting } = stepTurn(state, 1 / 60, false));
  expect(resting).toBe(true);
  expect(frames).toBeLessThan(150);
  expect(state).toMatchObject({ aim: 10, lead: 10, late: 10 });
  expect(stepTurn({ ...turnAt(0), aim: 90 }, 1 / 60, true)).toMatchObject({ resting: true, state: { lead: 90, late: 90 } });
});

test("a throw carries on up to its limit, and a drag that stopped does not", () => {
  let trail: Trail = [];
  for (let i = 0; i < 6; i++) trail = trace(trail, i * 20, i * 16);
  expect(thrown(trail, 0, 100, 80)).toBeGreaterThan(200);
  expect(thrown(trail, 0, 100, 80)).toBeLessThanOrEqual(250);
  expect(thrown(trail, 0, 100, 400)).toBe(100);
  expect(thrown([{ t: 0, at: 5 }], 5, 5, 10)).toBe(5);
  expect(thrown(trail, 96, 100, 80)).toBe(100);
});

test("every color carries white text", () => {
  for (let hue = 0; hue < 360; hue += 5) {
    const [r, g, b] = [1, 3, 5].map((at) => { const v = parseInt(hueColor(hue).slice(at, at + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    expect(1.05 / (0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05)).toBeGreaterThanOrEqual(4.45);
  }
  expect(whole(-1)).toBe(359);
  expect(dropPath(1)).not.toContain("NaN");
});
