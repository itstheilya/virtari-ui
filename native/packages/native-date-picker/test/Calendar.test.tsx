import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Calendar, CalendarDate, I18nProvider, RangeCalendar, type DateValue } from "../src";
import { fallbackMonthName, localizeDigits, monthName, spokenDate } from "../src/i18n";
import { PersianCalendar } from "@internationalized/date";

const day = (text: string) => screen.getByRole("button", { name: new RegExp(text) });

// The current day has an extra word in its label, so only the date is fixed here and timers stay real.
beforeEach(() => {
  jest.useFakeTimers({
    now: new Date(2026, 11, 2, 12),
    doNotFake: ["hrtime", "nextTick", "performance", "queueMicrotask", "requestAnimationFrame", "cancelAnimationFrame", "requestIdleCallback", "cancelIdleCallback", "setImmediate", "clearImmediate", "setInterval", "clearInterval", "setTimeout", "clearTimeout"],
  });
});
afterEach(() => { jest.useRealTimers(); });

test("every day says its full date and whether it is selected or unavailable", async () => {
  const onChange = jest.fn();
  await render(<Calendar locale="en-US" value={new CalendarDate(2026, 12, 24)} onChange={onChange} isDateUnavailable={(date) => date.day === 25} />);
  expect(day("Thursday, December 24, 2026").props.accessibilityState).toMatchObject({ selected: true, disabled: false });
  expect(day("Friday, December 25, 2026, Not available").props.accessibilityState).toMatchObject({ selected: false, disabled: true });

  await fireEvent.press(day("December 25, 2026"));
  expect(onChange).not.toHaveBeenCalled();
  await fireEvent.press(day("December 8, 2026"));
  expect(onChange.mock.calls[0][0].toString()).toBe("2026-12-08");
});

test("the arrows turn the month and stop at the limits", async () => {
  await render(<Calendar locale="en-US" defaultValue={new CalendarDate(2026, 12, 24)} minValue={new CalendarDate(2026, 12, 10)} />);
  expect(screen.getByRole("button", { name: "Previous month" }).props.accessibilityState).toMatchObject({ disabled: true });
  expect(day("December 9, 2026").props.accessibilityState).toMatchObject({ disabled: true });
  await fireEvent.press(screen.getByRole("button", { name: "Next month" }));
  expect(screen.getByRole("button", { name: "Choose month, January" })).toBeTruthy();
  expect(day("Friday, January 1, 2027")).toBeTruthy();
});

test("the year wheel changes the year when it is confirmed", async () => {
  await render(<Calendar locale="en-US" defaultValue={new CalendarDate(2026, 12, 24)} />);
  await fireEvent.press(screen.getByRole("button", { name: "Choose year, 2026" }));
  const wheel = screen.getByRole("adjustable", { name: "Year" });
  expect(wheel.props.accessibilityValue).toEqual({ text: "2026" });
  await fireEvent(wheel, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  await fireEvent.press(screen.getByRole("button", { name: "Change year" }));
  expect(screen.getByRole("button", { name: "Choose year, 2027" })).toBeTruthy();
});

test("a range takes two taps in either order and stops before a day that is taken", async () => {
  const onChange = jest.fn();
  await render(<RangeCalendar locale="en-US" defaultFocusedValue={new CalendarDate(2026, 12, 1)} onChange={onChange} isDateUnavailable={(date) => date.day === 20} />);
  await fireEvent.press(day("December 12, 2026"));
  expect(onChange).not.toHaveBeenCalled();
  await fireEvent.press(day("December 8, 2026"));
  expect(onChange.mock.calls[0][0].start.toString()).toBe("2026-12-08");
  expect(onChange.mock.calls[0][0].end.toString()).toBe("2026-12-12");
  expect(day("December 8, 2026, Start of range").props.accessibilityState).toMatchObject({ selected: true });
  expect(day("December 10, 2026").props.accessibilityState).toMatchObject({ selected: true });

  await fireEvent.press(day("December 18, 2026"));
  await fireEvent.press(day("December 23, 2026"));
  expect(onChange.mock.calls[1][0].end.toString()).toBe("2026-12-19");
});

test("Persian shows Jalali months and Persian digits, and still reports the app's own calendar", async () => {
  const onChange = jest.fn<void, [DateValue]>();
  await render(<I18nProvider locale="fa-IR"><Calendar value={new CalendarDate(2026, 12, 24)} onChange={onChange} /></I18nProvider>);
  expect(screen.getByText("دی")).toBeTruthy();
  expect(screen.getByText("۱۴۰۵")).toBeTruthy();
  const selected = screen.getByRole("button", { selected: true });
  // Engines order the words differently, so only the words themselves are checked.
  for (const word of ["پنجشنبه", "دی", "۱۴۰۵", "۳"]) expect(selected.props.accessibilityLabel).toContain(word);
  await fireEvent.press(screen.getByRole("button", { name: /(^|[^۰-۹])۱۰([^۰-۹]|$)/ }));
  expect(onChange.mock.calls[0]![0].calendar.identifier).toBe("gregory");
  expect(onChange.mock.calls[0]![0].toString()).toBe("2026-12-31");
});

test("an engine without the calendar falls back to built-in names instead of throwing", async () => {
  const real = Intl.DateTimeFormat;
  // Hermes on some devices: the constructor exists and rejects what it does not know.
  (Intl as { DateTimeFormat: unknown }).DateTimeFormat = function broken() { throw new RangeError("unsupported"); };
  try {
    const dey = new CalendarDate(new PersianCalendar(), 1405, 10, 3);
    expect(monthName(dey, "fa-AF")).toBe("دی");
    expect(spokenDate(dey, "fa-AF")).toBe("پنجشنبه ۳ دی ۱۴۰۵");
    await render(<Calendar locale="fa-AF" value={new CalendarDate(2026, 12, 24)} />);
    expect(screen.getByText("دی")).toBeTruthy();
  } finally {
    Intl.DateTimeFormat = real;
  }
  expect(fallbackMonthName("persian", 1, "en")).toBe("Farvardin");
  expect(localizeDigits("2026/12", "ar-EG")).toBe("٢٠٢٦/١٢");
  await act(async () => {});
});
