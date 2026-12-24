import type { CalendarLabels } from "./Calendar";
import type { SegmentLabels } from "./segments";

/** Names of the time wheels. */
export interface WheelLabels { hour: string; minute: string; second: string; millisecond: string; period: string }
export const WHEEL_LABELS: WheelLabels = { hour: "Hour", minute: "Minute", second: "Second", millisecond: "Millisecond", period: "AM/PM" };

export interface TimeFieldLabels {
  /** The clock button at the end of the field. */
  openPicker: string;
  /** Sheet title when the field has no label. */
  title: string;
  cancel: string;
  apply: string;
  segments?: Partial<SegmentLabels>;
  wheels?: Partial<WheelLabels>;
}
export const TIME_FIELD_LABELS: TimeFieldLabels = { openPicker: "Choose time", title: "Set time", cancel: "Cancel", apply: "Set time" };

/** Every built-in word of DatePicker and DateRangePicker. */
export interface PickerLabels {
  /** Sheet title when the picker has no label. */
  title: string;
  timeTitle: string;
  /** Read for the trigger when nothing is chosen. */
  empty: string;
  time: string;
  startTime: string;
  endTime: string;
  cancel: string;
  apply: string;
  setTime: string;
  /** Between the two dates of a range, in the trigger. */
  to: string;
  calendar?: Partial<CalendarLabels>;
  segments?: Partial<SegmentLabels>;
  wheels?: Partial<WheelLabels>;
}
export const PICKER_LABELS: PickerLabels = {
  title: "Select date",
  timeTitle: "Select time",
  empty: "No date chosen",
  time: "Time",
  startTime: "Start time",
  endTime: "End time",
  cancel: "Cancel",
  apply: "Apply",
  setTime: "Set time",
  to: "to",
};
