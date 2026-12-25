import { Dimensions } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { CalendarDate, CalendarDateTime, DatePicker, DatePickerPresets, DateRangePicker } from "../src";

const day = (text: string) => screen.getByRole("button", { name: new RegExp(text) });

test("the trigger says what is chosen, and the sheet changes it only on Apply", async () => {
  const onChange = jest.fn();
  await render(<DatePicker label="Due date" locale="en-US" defaultValue={new CalendarDate(2026, 12, 24)} onChange={onChange} />);
  const trigger = screen.getByRole("button", { name: "Due date" });
  expect(trigger.props.accessibilityValue).toEqual({ text: "Thursday, December 24, 2026" });
  expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();

  await fireEvent.press(trigger);
  // The sheet is a dialog named after its title.
  let sheet = day("December 8, 2026").parent;
  while (sheet && sheet.props.role !== "dialog") sheet = sheet.parent;
  expect(sheet?.props.accessibilityLabel).toBe("Due date");
  await fireEvent.press(day("December 8, 2026"));
  await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
  expect(onChange).not.toHaveBeenCalled();

  await fireEvent.press(screen.getByRole("button", { name: "Due date" }));
  await fireEvent.press(day("December 9, 2026"));
  await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
  expect(onChange.mock.calls[0][0].toString()).toBe("2026-12-09");
  expect(screen.getByRole("button", { name: "Due date" }).props.accessibilityValue).toEqual({ text: "Wednesday, December 9, 2026" });
});

test("a date with a time keeps the time through the calendar and sets it on the wheels", async () => {
  const onChange = jest.fn();
  await render(<DatePicker label="Meeting" locale="en-US" hourCycle={24} defaultValue={new CalendarDateTime(2026, 12, 28, 9, 30)} onChange={onChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Meeting" }));
  await fireEvent.press(day("December 29, 2026"));
  await fireEvent.press(screen.getByRole("button", { name: "Time, 09:30" }));
  await fireEvent(screen.getByRole("adjustable", { name: "Hour" }), "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  await fireEvent.press(screen.getByRole("button", { name: "Set time" }));
  await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
  expect(onChange.mock.calls[0][0].toString()).toBe("2026-12-29T10:30:00");
});

test("a preset is a radio that fills the sheet, and disabled pickers do not open", async () => {
  const onChange = jest.fn();
  const presets = [{ id: "new-year", label: "New Year", value: new CalendarDate(2027, 1, 1) }];
  await render(
    <>
      <DatePicker label="Start" locale="en-US" defaultValue={new CalendarDate(2026, 12, 24)} onChange={onChange} presets={({ value, setValue }) => <DatePickerPresets presets={presets} value={value} onSelect={setValue} />} />
      <DatePicker label="Locked" isDisabled />
    </>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Locked" }));
  expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();

  await fireEvent.press(screen.getByRole("button", { name: "Start" }));
  const radio = screen.getByRole("radio", { name: "New Year" });
  expect(radio.props.accessibilityState).toMatchObject({ checked: false });
  await fireEvent.press(radio);
  expect(screen.getByRole("radio", { name: "New Year" }).props.accessibilityState).toMatchObject({ checked: true });
  expect(screen.getByRole("button", { name: "Choose month, January" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
  expect(onChange.mock.calls[0][0].toString()).toBe("2027-01-01");
});

test("a range picker needs both ends before Apply works", async () => {
  const onChange = jest.fn();
  await render(<DateRangePicker label="Stay" locale="en-US" placeholderValue={new CalendarDate(2026, 12, 1)} onChange={onChange} />);
  const trigger = screen.getByRole("button", { name: "Stay" });
  expect(trigger.props.accessibilityValue).toEqual({ text: "No date chosen" });
  await fireEvent.press(trigger);
  expect(screen.getByRole("button", { name: "Apply" }).props.accessibilityState).toMatchObject({ disabled: true });
  await fireEvent.press(day("December 8, 2026"));
  await fireEvent.press(day("December 11, 2026"));
  await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
  expect(onChange.mock.calls[0][0].start.toString()).toBe("2026-12-08");
  expect(onChange.mock.calls[0][0].end.toString()).toBe("2026-12-11");
  expect(screen.getByRole("button", { name: "Stay" }).props.accessibilityValue).toEqual({ text: "Tuesday, December 8, 2026 to Friday, December 11, 2026" });
});

test("without a value the sheet opens on the month of the placeholder", async () => {
  await render(<DatePicker label="Party" locale="en-US" placeholderValue={new CalendarDate(2031, 5, 1)} />);
  await fireEvent.press(screen.getByRole("button", { name: "Party" }));
  expect(day("May 8, 2031")).toBeTruthy();
});

const setWindow = (width: number, height: number) => act(async () => { Dimensions.set({ window: { width, height, scale: 2, fontScale: 1 }, screen: { width, height, scale: 2, fontScale: 1 } }); });

test.each([[820, 1180], [1180, 820], [844, 390], [568, 320]])("in a %i by %i window the calendar, its title and its actions are there, and a chosen day survives a turn", async (width, height) => {
  const onChange = jest.fn();
  await setWindow(width, height);
  try {
    await render(<DatePicker label="Due date" locale="en-US" defaultValue={new CalendarDate(2026, 12, 24)} onChange={onChange} />);
    await fireEvent.press(screen.getByRole("button", { name: "Due date" }));
    expect(screen.getByRole("header", { name: "Due date" })).toBeTruthy();
    // Cancel and Apply stay under the calendar, so there is no second way to close that could be mistaken for one of them.
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    await fireEvent.press(day("December 9, 2026"));
    await setWindow(height, width);
    await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
    expect(onChange.mock.calls[0][0].toString()).toBe("2026-12-09");
  } finally {
    await setWindow(750, 1334);
  }
});
