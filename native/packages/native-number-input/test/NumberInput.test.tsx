import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { FieldContext } from "@virtari-packages/native-core";
import { NumberInput } from "../src";
import { localize, numberSymbols, toDraft } from "../src/number";

const plus = () => screen.getByRole("button", { name: "Increase value" });

test("steps by the step, stops at the limit and disables the button there", async () => {
  const onChange = jest.fn();
  await render(<NumberInput accessibilityLabel="Price" defaultValue={0.1} step={0.2} max={0.5} onChange={onChange} />);
  await fireEvent.press(plus());
  await fireEvent.press(plus());
  expect(onChange.mock.calls).toEqual([[0.3], [0.5]]);
  expect(screen.getByRole("button", { name: "Increase value", disabled: true })).toBeTruthy();
});

test("holding repeats until release, and the release does not add a step", async () => {
  jest.useFakeTimers();
  const onChange = jest.fn();
  await render(<NumberInput accessibilityLabel="Count" defaultValue={0} max={100} onChange={onChange} />);
  await fireEvent(plus(), "pressIn", { nativeEvent: {} });
  await act(async () => { jest.advanceTimersByTime(400 + 110 * 3); });
  const held = onChange.mock.calls.length;
  expect(held).toBe(4);
  await fireEvent(plus(), "pressOut", { nativeEvent: {} });
  await act(async () => { jest.advanceTimersByTime(2000); });
  expect(onChange).toHaveBeenCalledTimes(held);
  jest.useRealTimers();
});

test("keeps a draft while typing, reports empty as undefined, clamps on blur", async () => {
  const onChange = jest.fn();
  await render(<NumberInput accessibilityLabel="Count" defaultValue={5} min={1} max={10} onChange={onChange} />);
  const input = screen.getByLabelText("Count");
  await fireEvent.changeText(input, "");
  expect(onChange).toHaveBeenLastCalledWith(undefined);
  await fireEvent.changeText(input, "7.");
  expect(input.props.value).toBe("7.");
  await fireEvent.changeText(input, "7x");
  expect(input.props.value).toBe("7.");
  await fireEvent.changeText(input, "70");
  await fireEvent(input, "blur");
  expect(input.props.value).toBe("10");
  expect(onChange).toHaveBeenLastCalledWith(10);
});

test("a controlled field shows only what it is given", async () => {
  await render(<NumberInput accessibilityLabel="Count" value={3} />);
  await fireEvent.press(plus());
  expect(screen.getByLabelText("Count").props.value).toBe("3");
});

test("reads and writes the digits of a locale", async () => {
  const onChange = jest.fn();
  await render(<NumberInput accessibilityLabel="Count" locale="fa" defaultValue={12.5} onChange={onChange} />);
  const input = screen.getByLabelText("Count");
  expect(input.props.value).toBe("۱۲٫۵");
  await fireEvent.changeText(input, "٤۲");
  expect(onChange).toHaveBeenLastCalledWith(42);
  expect(input.props.value).toBe("۴۲");
});

test("separators", () => {
  const plain = numberSymbols(), en = numberSymbols("en"), de = numberSymbols("de");
  expect(toDraft("1,5", plain)).toBe("1.5");
  expect(toDraft("1,234", en, true)).toBe("1234");
  expect(toDraft("1.234,5", de, true)).toBe("1234.5");
  expect(toDraft("1,234,567", plain, true)).toBe("1234567");
  expect(toDraft("1.5.", plain)).toBeNull();
  expect(localize("-1.5", de)).toBe("-1,5");
});

test("takes label, hint and disabled from its field", async () => {
  await render(<FieldContext.Provider value={{ label: "Guests", description: "Up to 8", disabled: true }}><NumberInput defaultValue={2} /></FieldContext.Provider>);
  const input = screen.getByLabelText("Guests");
  expect(input.props.accessibilityHint).toBe("Up to 8");
  expect(input.props.editable).toBe(false);
  expect(screen.getByRole("button", { name: "Decrease value", disabled: true })).toBeTruthy();
});
