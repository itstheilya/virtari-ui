import {
  BuddhistCalendar, CalendarDate, EthiopicAmeteAlemCalendar, EthiopicCalendar, GregorianCalendar, HebrewCalendar,
  IndianCalendar, IslamicCivilCalendar, IslamicTabularCalendar, IslamicUmalquraCalendar, JapaneseCalendar,
  PersianCalendar, TaiwanCalendar, Time, toCalendar, toCalendarDate, toCalendarDateTime,
  type Calendar, type CalendarDateTime, type DateValue, type ZonedDateTime,
} from "@internationalized/date";

export type { DateValue };
export type TimeValue = Time | CalendarDateTime | ZonedDateTime;
export interface DateRange { start: DateValue; end: DateValue }

export type CalendarSystem =
  | "gregory" | "persian" | "islamic-umalqura" | "islamic-civil" | "islamic-tbla" | "buddhist"
  | "japanese" | "hebrew" | "indian" | "ethiopic" | "ethioaa" | "roc";

export function createCalendar(identifier: string): Calendar {
  switch (identifier) {
    case "persian": return new PersianCalendar();
    case "islamic-umalqura": return new IslamicUmalquraCalendar();
    case "islamic":
    case "islamic-civil": return new IslamicCivilCalendar();
    case "islamic-tbla": return new IslamicTabularCalendar();
    case "buddhist": return new BuddhistCalendar();
    case "japanese": return new JapaneseCalendar();
    case "hebrew": return new HebrewCalendar();
    case "indian": return new IndianCalendar();
    case "ethiopic": return new EthiopicCalendar();
    case "ethioaa": return new EthiopicAmeteAlemCalendar();
    case "roc": return new TaiwanCalendar();
    default: return new GregorianCalendar();
  }
}

/** Adds the calendar to a locale, as `fa-IR-u-ca-persian`. A locale that already names one keeps it. */
export function resolveLocale(locale: string, calendar?: CalendarSystem): string {
  if (!calendar || calendar === "gregory") return locale;
  return locale.includes("-u-") ? locale : `${locale}-u-ca-${calendar}`;
}

export type Granularity = "day" | "hour" | "minute" | "second";

export const hasTime = (value: DateValue | TimeValue | null | undefined): value is CalendarDateTime | ZonedDateTime =>
  !!value && "hour" in value && "day" in value;

/** The day a value falls on, in the calendar that is shown. */
export const dayOf = (value: DateValue, calendar: Calendar): CalendarDate => toCalendar(toCalendarDate(value), calendar);

export const timeOf = (value: DateValue | TimeValue | null | undefined): Time | null =>
  value && "hour" in value ? new Time(value.hour, value.minute, value.second, value.millisecond) : null;

/**
 * Puts a picked day, and a time when there is one, into the shape the app works with:
 * the calendar and type of `template` when it has one, otherwise a Gregorian date.
 */
export function shapeValue(day: CalendarDate, time: Time | null, template: DateValue | null | undefined, emit: Calendar): DateValue {
  if (template) {
    const at = toCalendar(day, template.calendar);
    const dated = template.set({ era: at.era, year: at.year, month: at.month, day: at.day });
    if ("hour" in dated && time) return dated.set({ hour: time.hour, minute: time.minute, second: time.second, millisecond: time.millisecond });
    if (!("hour" in dated) && time) return toCalendarDateTime(dated, time);
    return dated;
  }
  const date = toCalendar(day, emit);
  return time ? toCalendarDateTime(date, time) : date;
}

export function nowAsTime(granularity: Granularity = "minute"): Time {
  const now = new Date();
  return new Time(now.getHours(), granularity === "hour" ? 0 : now.getMinutes(), granularity === "second" ? now.getSeconds() : 0);
}

export const clampDay = (day: CalendarDate, min?: CalendarDate | null, max?: CalendarDate | null): CalendarDate =>
  min && day.compare(min) < 0 ? min : max && day.compare(max) > 0 ? max : day;

/** Today on the device's clock, without asking Intl for a time zone. */
export function todayIn(calendar: Calendar): CalendarDate {
  const now = new Date();
  return toCalendar(new CalendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate()), calendar);
}

export const sameMonth = (a: CalendarDate, b: CalendarDate) => a.era === b.era && a.year === b.year && a.month === b.month;
