import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { CalendarDate, DateField, I18nProvider, ScrollWheel, Time, TimeField } from "../src";

const step = (name: string | RegExp, action: "increment" | "decrement") =>
  fireEvent(screen.getByRole("adjustable", { name }), "accessibilityAction", { nativeEvent: { actionName: action } });

test("typing fills the segments in turn and reports a date once it is whole", async () => {
  const onChange = jest.fn();
  await render(<DateField label="Due" locale="en-US" onChange={onChange} />);
  const month = screen.getByRole("adjustable", { name: "Due, month" });
  expect(month.props.accessibilityValue).toEqual({ text: "Empty" });
  await fireEvent.press(month);
  const input = screen.getByTestId("segment-keys", { includeHiddenElements: true });
  for (const key of "12242026") await fireEvent.changeText(input, ` ${key}`);
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ year: 2026, month: 12, day: 24 }));
  expect(screen.getByRole("adjustable", { name: "Due, day" }).props.accessibilityValue).toEqual({ text: "24" });

  // A leap day survives the years typed on the way to its own.
  await fireEvent.press(screen.getByRole("adjustable", { name: "Due, month" }));
  for (const key of "02292024") await fireEvent.changeText(input, ` ${key}`);
  expect(onChange.mock.lastCall[0].toString()).toBe("2024-02-29");

  // Backspace empties the year, which is where typing ended.
  await fireEvent.changeText(input, "");
  expect(onChange).toHaveBeenLastCalledWith(null);
});

test("a screen reader steps a segment, and the day stays inside its month", async () => {
  const onChange = jest.fn();
  await render(<DateField accessibilityLabel="Due" locale="en-US" defaultValue={new CalendarDate(2026, 1, 31)} onChange={onChange} />);
  await step("Due, month", "increment");
  expect(onChange.mock.calls[0][0].toString()).toBe("2026-02-28");
});

test("Persian digits are shown and accepted", async () => {
  const onChange = jest.fn();
  await render(<I18nProvider locale="fa-IR"><DateField accessibilityLabel="تاریخ" defaultValue={new CalendarDate(2026, 12, 24)} onChange={onChange} /></I18nProvider>);
  expect(screen.getByText("۱۴۰۵")).toBeTruthy();
  await fireEvent.press(screen.getByRole("adjustable", { name: "تاریخ, day" }));
  await fireEvent.changeText(screen.getByTestId("segment-keys", { includeHiddenElements: true }), " ۹");
  expect(onChange.mock.calls[0][0].toString()).toBe("2026-12-30");
});

test("a time field steps hours, flips AM and PM, and marks a time outside its limits", async () => {
  const onChange = jest.fn();
  await render(<TimeField label="Alarm" locale="en-US" hourCycle={12} defaultValue={new Time(7, 30)} maxValue={new Time(12)} errorMessage="Mornings only" onChange={onChange} />);
  await step("Alarm, hour", "increment");
  expect(onChange.mock.calls[0][0].toString()).toBe("08:30:00");
  expect(screen.queryByText("Mornings only")).toBeNull();
  await fireEvent.press(screen.getByRole("adjustable", { name: "Alarm, AM or PM" }));
  expect(onChange.mock.calls[1][0].toString()).toBe("20:30:00");
  expect(screen.getByText("Mornings only")).toBeTruthy();
});

test("the clock opens wheels, and only Set time keeps what they show", async () => {
  const onChange = jest.fn();
  await render(<TimeField label="Alarm" locale="en-US" hourCycle={24} defaultValue={new Time(7, 30)} onChange={onChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Alarm, Choose time" }));
  await fireEvent(screen.getByRole("adjustable", { name: "Minute" }), "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  expect(onChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Set time" }));
  expect(onChange.mock.calls[0][0].toString()).toBe("07:31:00");
});

test("a wheel is one adjustable control that stops at its ends", async () => {
  const onChange = jest.fn();
  await render(<ScrollWheel label="Hour" values={[0, 1, 2]} value={2} formatValue={String} onChange={onChange} />);
  const wheel = screen.getByRole("adjustable", { name: "Hour" });
  expect(wheel.props.accessibilityValue).toEqual({ text: "2" });
  await fireEvent(wheel, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  expect(onChange).not.toHaveBeenCalled();
  await fireEvent(wheel, "accessibilityAction", { nativeEvent: { actionName: "decrement" } });
  expect(onChange).toHaveBeenCalledWith(1);
});
