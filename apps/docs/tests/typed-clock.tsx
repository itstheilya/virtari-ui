import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import {
  DateField, DatePicker, DateRangePicker, TimeField, parseTime, parseZonedDateTime,
  type DateValue, type DateRange, type TimeFieldProps,
} from "@virtari-packages/react-date-picker";

const typedTimes = [
  ["2pm", "14:00"], ["10pm", "22:00"], ["11 am", "11:00"], ["2 pm", "14:00"],
  ["2:30 PM", "14:30"], ["2:30pm", "14:30"], ["2.30pm", "14:30"], ["1:30 p.m.", "13:30"],
  ["02:05am", "02:05"], ["10:00pm", "22:00"], ["10:00 AM", "10:00"],
  ["11:59pm", "23:59"], ["12am", "00:00"], ["12pm", "12:00"],
  ["12:15am", "00:15"], ["12:15 PM", "12:15"], ["10:00pam", "10:00"],
  ["14:30", "14:30"], ["2:30", "02:30"], ["0:15", "00:15"], ["1430", "14:30"],
] as const;

type TimeValue = NonNullable<TimeFieldProps["value"]>;
const root = createRoot(document.getElementById("root")!);
const report = document.getElementById("results")!;
const checks: string[] = [];
let mounting = 0;
let held: TimeValue | null = null;
let range: DateRange | null = null;

const timeText = (value: TimeValue | DateValue | null) => value && "hour" in value
  ? `${String(value.hour).padStart(2, "0")}:${String(value.minute).padStart(2, "0")}` : null;
const check = (label: string, actual: unknown, expected: unknown) => {
  checks.push(actual === expected ? `PASS ${label}` : `FAIL ${label}: expected ${expected}, received ${actual}`);
};

function TimeCase({ start, hourCycle, isReadOnly, isDisabled, showPicker = true }: {
  start: TimeValue | null; hourCycle: 12 | 24; isReadOnly?: boolean; isDisabled?: boolean; showPicker?: boolean;
}) {
  const [value, setValue] = useState(start);
  held = value;
  return <TimeField value={value} onChange={setValue} aria-label="Time" locale="en-US"
    hourCycle={hourCycle} overlayMode="popover" showPicker={showPicker} isReadOnly={isReadOnly} isDisabled={isDisabled} />;
}

function DateCase({ picker, start, hourCycle }: { picker: boolean; start: DateValue | null; hourCycle: 12 | 24 }) {
  const [value, setValue] = useState<DateValue | null>(start);
  held = value && "hour" in value ? value : null;
  const props = { value, onChange: setValue, hourCycle, locale: "en-US", granularity: "minute", "aria-label": "Date and time" } as const;
  return picker ? <DatePicker {...props} overlayMode="popover" /> : <DateField {...props} />;
}

function RangeCase({ start, hourCycle }: { start: DateRange; hourCycle: 12 | 24 }) {
  const [value, setValue] = useState<DateRange | null>(start);
  range = value;
  return <DateRangePicker value={value} onChange={setValue} aria-label="Date and time range" locale="en-US"
    granularity="minute" hourCycle={hourCycle} overlayMode="popover" />;
}

function mount(element: ReactNode) {
  flushSync(() => root.render(<div key={++mounting}>{element}</div>));
}

function segment(type: string, index = 0) {
  return document.querySelectorAll<HTMLElement>(`#root [data-type="${type}"]`)[index];
}

// React Aria's numeric segment entry uses the browser's beforeinput event.
// Follow focus after each character, including automatic advance to a button.
function type(keys: string, target = segment("hour"), keyboard = true) {
  target.focus();
  for (const key of keys) {
    const active = document.activeElement!;
    const press = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    if (keyboard) flushSync(() => active.dispatchEvent(press));
    if (!press.defaultPrevented && active.getAttribute("contenteditable") === "true") {
      flushSync(() => active.dispatchEvent(new InputEvent("beforeinput", {
        data: key, inputType: "insertText", bubbles: true, cancelable: true,
      })));
    }
    if (keyboard) flushSync(() => active.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true })));
  }
  flushSync(() => (document.activeElement as HTMLElement).blur());
}

const settle = () => new Promise<void>(resolve => setTimeout(resolve, 100));

async function editOverlayTime(selector: string, index: number) {
  const trigger = document.querySelector<HTMLElement>(`#root .${selector}-trigger`)!;
  flushSync(() => trigger.click());
  await settle();
  const content = document.querySelector<HTMLElement>(`.${selector}-content`)!;
  const hour = content.querySelectorAll<HTMLElement>('.vds-time-field-segment[data-type="hour"]')[index];
  type("2:30 PM", hour);
  const apply = Array.from(content.querySelectorAll("button")).find(button => button.textContent?.trim() === "Apply")!;
  flushSync(() => apply.click());
  await settle();
}

async function run() {
  for (const hourCycle of [24, 12] as const) {
    for (const start of [null, "18:45"]) {
      const initial = start ? parseTime(start) : null;
      for (const [keys, expected] of typedTimes.filter(([keys]) => hourCycle === 24 || /[ap]/i.test(keys))) {
        mount(<TimeCase start={initial} hourCycle={hourCycle} />);
        type(keys);
        check(`TimeField ${hourCycle} ${start} "${keys}"`, timeText(held), expected);
      }
      for (const keys of ["13pm", "14:30am", "2:3pm", "2:7pm", ...hourCycle === 24 ? ["0:15pm", "230pm"] : []]) {
        mount(<TimeCase start={initial} hourCycle={hourCycle} />);
        type(keys);
        check(`ambiguous ${hourCycle} ${start} "${keys}"`, timeText(held), start);
      }
    }
    const zoned = parseZonedDateTime("2026-03-20T18:45:10[Asia/Tehran]");
    const expected = zoned.set({ hour: 14, minute: 30 }).toString();
    mount(<TimeCase start={zoned} hourCycle={hourCycle} showPicker={false} />);
    type("2:30pm");
    check(`zoned TimeField ${hourCycle}`, held?.toString(), expected);
    for (const picker of [false, true]) {
      mount(<DateCase picker={picker} start={zoned} hourCycle={hourCycle} />);
      type("2:30 PM");
      check(`${picker ? "DatePicker" : "DateField"} ${hourCycle}`, held?.toString(), expected);
      mount(<DateCase picker={picker} start={zoned} hourCycle={hourCycle} />);
      type("13pm");
      check(`ambiguous ${picker ? "DatePicker" : "DateField"} ${hourCycle}`, held?.toString(), zoned.toString());
      mount(<DateCase picker={picker} start={null} hourCycle={hourCycle} />);
      type("2:30 PM");
      check(`incomplete ${picker ? "DatePicker" : "DateField"} remains incomplete ${hourCycle}`, held, null);
      check(`incomplete ${picker ? "DatePicker" : "DateField"} hour ${hourCycle}`, segment("hour").textContent, hourCycle === 24 ? "14" : "02");
      check(`incomplete ${picker ? "DatePicker" : "DateField"} minute ${hourCycle}`, segment("minute").textContent, "30");
    }
    const end = zoned.add({ days: 2 });
    for (const index of [0, 1]) {
      mount(<RangeCase start={{ start: zoned, end }} hourCycle={hourCycle} />);
      type("2:30 PM", segment("hour", index));
      check(`range start ${hourCycle} editing endpoint ${index}`, range?.start.toString(), index === 0 ? expected : zoned.toString());
      check(`range end ${hourCycle} editing endpoint ${index}`, range?.end.toString(), index === 1 ? end.set({ hour: 14, minute: 30 }).toString() : end.toString());
    }
    mount(<DateCase picker start={zoned} hourCycle={hourCycle} />);
    await editOverlayTime("vds-date-picker", 0);
    check(`DatePicker overlay time ${hourCycle}`, held?.toString(), expected);
    mount(<RangeCase start={{ start: zoned, end }} hourCycle={hourCycle} />);
    await editOverlayTime("vds-date-range-picker", 1);
    check(`DateRangePicker overlay start ${hourCycle}`, range?.start.toString(), zoned.toString());
    check(`DateRangePicker overlay end ${hourCycle}`, range?.end.toString(), end.set({ hour: 14, minute: 30 }).toString());
    mount(<TimeCase start={parseTime("18:45")} hourCycle={hourCycle} isReadOnly />);
    type("2:30pm");
    check(`read-only ${hourCycle}`, timeText(held), "18:45");
    mount(<TimeCase start={parseTime("18:45")} hourCycle={hourCycle} isDisabled />);
    type("2:30pm");
    check(`disabled ${hourCycle}`, timeText(held), "18:45");
    mount(<TimeCase start={null} hourCycle={hourCycle} showPicker={false} />);
    type("2:30pm", segment("hour"), false);
    check(`beforeinput without keydown ${hourCycle}`, timeText(held), "14:30");
    mount(<TimeCase start={null} hourCycle={hourCycle} />);
    type("1pm");
    type("5:20am");
    check(`next time after a suffix ${hourCycle}`, timeText(held), "05:20");

    mount(<TimeCase start={parseTime("18:45")} hourCycle={hourCycle} />);
    const minute = segment("minute");
    minute.focus();
    flushSync(() => minute.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true })));
    check(`minute arrow ${hourCycle}`, timeText(held), "18:46");
    flushSync(() => minute.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true, cancelable: true })));
    type("5", minute);
    check(`minute Backspace and replacement ${hourCycle}`, timeText(held), "18:45");
  }
}

run().then(() => {
  report.textContent = `${checks.filter(line => line.startsWith("PASS")).length}/${checks.length} checks passed\n${checks.join("\n")}`;
}).catch(error => {
  report.textContent = `FAIL fixture crashed: ${String(error)}\n${checks.join("\n")}`;
});
