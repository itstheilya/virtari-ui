import { CalendarDate, CalendarDateTime, Time, toCalendar, toCalendarDate, toZoned, type Calendar } from "@internationalized/date";
import { hasTime, todayIn, type DateValue, type Granularity, type TimeValue } from "./date-utils";
import { dateTokens, dayPeriods, formatNumber, isRtlLocale, type FieldToken } from "./i18n";

export type SegmentType = "year" | "month" | "day" | "hour" | "minute" | "second" | "dayPeriod";

/** What has been entered so far. `hour` is 0 to 23 whatever the clock shows. */
export interface Parts {
  year?: number;
  month?: number;
  day?: number;
  hour?: number;
  minute?: number;
  second?: number;
  /** 0 before noon, 1 after. Only kept while the hour is still empty. */
  period?: number;
}

export interface Segment {
  type: SegmentType | "literal";
  text: string;
  placeholder: boolean;
  /** The number shown, as typed: 1 to 12 on a twelve-hour clock. */
  value: number | null;
  min: number;
  max: number;
  /** The largest number that can be typed. A day may be typed before the month and year that allow it. */
  typeMax: number;
  /** Where the arrows start from when the segment is empty. */
  seed: number;
  /** Digits after which typing moves on. */
  digits: number;
}

/** Spoken names and empty-state text of the segments. */
export interface SegmentLabels {
  year: string; month: string; day: string; hour: string; minute: string; second: string; dayPeriod: string;
  /** Read for a segment with nothing in it. */
  empty: string;
  yearPlaceholder: string; monthPlaceholder: string; dayPlaceholder: string; timePlaceholder: string;
}
export const SEGMENT_LABELS: SegmentLabels = {
  year: "year", month: "month", day: "day", hour: "hour", minute: "minute", second: "second", dayPeriod: "AM or PM",
  empty: "Empty",
  yearPlaceholder: "yyyy", monthPlaceholder: "mm", dayPlaceholder: "dd", timePlaceholder: "––",
};

export function timeTokens(granularity: Granularity, cycle: 12 | 24, locale: string): FieldToken[] {
  const clock: FieldToken[] = [{ type: "hour" }];
  if (granularity !== "hour") clock.push({ type: "literal", text: ":" }, { type: "minute" });
  if (granularity === "second") clock.push({ type: "literal", text: ":" }, { type: "second" });
  if (cycle === 24) return clock;
  // The row is drawn left to right, as digits are in every script, so a right-to-left language reads the period first.
  return isRtlLocale(locale) ? [{ type: "dayPeriod" }, { type: "literal", text: " " }, ...clock] : [...clock, { type: "literal", text: " " }, { type: "dayPeriod" }];
}

export function fieldTokens(locale: string, calendar: Calendar, granularity: Granularity, cycle: 12 | 24): FieldToken[] {
  const date = dateTokens(locale, calendar);
  return granularity === "day" ? date : [...date, { type: "literal", text: "  " }, ...timeTokens(granularity, cycle, locale)];
}

export function buildSegments(tokens: FieldToken[], parts: Parts, locale: string, calendar: Calendar | null, cycle: 12 | 24, labels: SegmentLabels): Segment[] {
  const today = calendar ? todayIn(calendar) : null;
  const known = calendar && parts.year !== undefined ? new CalendarDate(calendar, parts.year, Math.max(1, parts.month ?? 1), 1) : today;
  const [am, pm] = dayPeriods(locale);
  const now = new Date();
  return tokens.map((token): Segment => {
    if (token.type === "literal") return { type: "literal", text: token.text, placeholder: false, value: null, min: 0, max: 0, typeMax: 0, seed: 0, digits: 0 };
    const numeric = (value: number | undefined, min: number, max: number, seed: number, digits: number, empty: string, pad: number): Segment => ({
      type: token.type, value: value ?? null, min, max, typeMax: token.type === "day" ? 31 : max, seed, digits, placeholder: value === undefined,
      text: value === undefined ? empty : formatNumber(value, locale, pad),
    });
    switch (token.type) {
      case "year": return numeric(parts.year, 1, 9999, today?.year ?? 1, 4, labels.yearPlaceholder, 1);
      case "month": return numeric(parts.month, 1, known ? known.calendar.getMonthsInYear(known) : 12, today?.month ?? 1, 2, labels.monthPlaceholder, 2);
      case "day": return numeric(parts.day, 1, known && parts.month !== undefined ? known.calendar.getDaysInMonth(known) : 31, today?.day ?? 1, 2, labels.dayPlaceholder, 2);
      case "hour": {
        const shown = parts.hour === undefined ? undefined : cycle === 12 ? parts.hour % 12 || 12 : parts.hour;
        return cycle === 12
          ? numeric(shown, 1, 12, now.getHours() % 12 || 12, 2, labels.timePlaceholder, 2)
          : numeric(shown, 0, 23, now.getHours(), 2, labels.timePlaceholder, 2);
      }
      case "minute": return numeric(parts.minute, 0, 59, 0, 2, labels.timePlaceholder, 2);
      case "second": return numeric(parts.second, 0, 59, 0, 2, labels.timePlaceholder, 2);
      case "dayPeriod": {
        const period = parts.hour !== undefined ? (parts.hour >= 12 ? 1 : 0) : parts.period;
        return { type: "dayPeriod", value: period ?? null, min: 0, max: 1, typeMax: 1, seed: 0, digits: 0, placeholder: period === undefined, text: period === 1 ? pm : am };
      }
    }
  });
}

/** Applies one edited segment. `null` empties it. */
export function editParts(parts: Parts, type: SegmentType, value: number | null, cycle: 12 | 24): Parts {
  const next = { ...parts };
  if (type === "dayPeriod") {
    if (value === null) delete next.period;
    else if (next.hour !== undefined) next.hour = (next.hour % 12) + value * 12;
    else next.period = value;
    return next;
  }
  if (value === null) {
    if (type === "hour" && next.hour !== undefined) next.period = next.hour >= 12 ? 1 : 0;
    delete next[type];
    return next;
  }
  if (type === "hour" && cycle === 12) {
    const period = next.hour !== undefined ? (next.hour >= 12 ? 1 : 0) : next.period ?? 0;
    next.hour = (value % 12) + period * 12;
    delete next.period;
  } else next[type] = value;
  return next;
}

export function partsOfDate(value: DateValue, calendar: Calendar): Parts {
  const day = toCalendar(toCalendarDate(value), calendar);
  const parts: Parts = { year: day.year, month: day.month, day: day.day };
  return "hour" in value ? { ...parts, hour: value.hour, minute: value.minute, second: value.second } : parts;
}
export const partsOfTime = (value: TimeValue): Parts => ({ hour: value.hour, minute: value.minute, second: value.second });

/** A date once every segment it needs is filled, in the calendar and type the app works with. */
export function dateFromParts(parts: Parts, calendar: Calendar, granularity: Granularity, template: DateValue | null | undefined, emit: Calendar): DateValue | null {
  const { year, month, day, hour, minute, second } = parts;
  if (year === undefined || month === undefined || day === undefined) return null;
  const timed = granularity !== "day";
  if (timed && (hour === undefined || (granularity !== "hour" && minute === undefined) || (granularity === "second" && second === undefined))) return null;
  // The constructor pulls an impossible day back into its month.
  const date = toCalendar(new CalendarDate(calendar, year, month, day), template?.calendar ?? emit);
  if (!timed) {
    if (template && hasTime(template)) return template.set({ era: date.era, year: date.year, month: date.month, day: date.day });
    return date;
  }
  const stamp = new CalendarDateTime(date.calendar, date.era, date.year, date.month, date.day, hour, minute ?? 0, second ?? 0);
  return template && "timeZone" in template ? toZoned(stamp, template.timeZone) : stamp;
}

export function timeFromParts(parts: Parts, granularity: Granularity, template: TimeValue | null | undefined): TimeValue | null {
  const { hour, minute, second } = parts;
  if (hour === undefined || (granularity !== "hour" && minute === undefined) || (granularity === "second" && second === undefined)) return null;
  const fields = { hour, minute: minute ?? 0, second: second ?? 0 };
  return template && "day" in template ? template.set(fields) : new Time(fields.hour, fields.minute, fields.second, template?.millisecond ?? 0);
}

/** `09:30 PM` in the locale's digits, in reading order, for a label or a screen reader. */
export function timeText(time: { hour: number; minute: number; second: number }, granularity: Granularity, cycle: 12 | 24, locale: string): string {
  const hour = cycle === 12 ? time.hour % 12 || 12 : time.hour;
  let text = formatNumber(hour, locale, 2);
  if (granularity !== "hour") text += `:${formatNumber(time.minute, locale, 2)}`;
  if (granularity === "second") text += `:${formatNumber(time.second, locale, 2)}`;
  return cycle === 12 ? `${text} ${dayPeriods(locale)[time.hour >= 12 ? 1 : 0]}` : text;
}
