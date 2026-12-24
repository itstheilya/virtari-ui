import { createContext, useContext, useMemo, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { getDayOfWeek, type Calendar, type CalendarDate } from "@internationalized/date";
import { ThemeScope, useDirection, type Direction } from "@virtari-packages/native-core";
import { createCalendar, resolveLocale, type CalendarSystem } from "./date-utils";

/*
 * Hermes ships only part of Intl, and what it has depends on the device. Every
 * formatter here is tried once, checked against what was asked for, and backed
 * by a small table, so a missing calendar or language shows names instead of
 * throwing. Digits never go through Intl: they are mapped here, the same on
 * every engine.
 */

const I18nContext = createContext<string | null>(null);

export interface I18nProviderProps {
  /** BCP 47 tag, such as `fa-IR` or `en-GB-u-ca-buddhist`. */
  locale: string;
  children?: ReactNode;
}

/** Sets the language, calendar and digits of every date component inside. */
export function I18nProvider({ locale, children }: I18nProviderProps) {
  return <I18nContext.Provider value={locale}>{children}</I18nContext.Provider>;
}

let device: string | undefined;
function deviceLocale(): string {
  if (device) return device;
  try { device = Intl.DateTimeFormat().resolvedOptions().locale || "en-US"; } catch { device = "en-US"; }
  return device;
}

const RTL_LANGUAGES = new Set(["ar", "fa", "he", "iw", "ur", "ps", "sd", "ug", "yi", "dv", "ckb"]);
export const languageOf = (locale: string) => locale.split("-")[0]!.toLowerCase();
export const isRtlLocale = (locale: string) => RTL_LANGUAGES.has(languageOf(locale)) || /-(Arab|Hebr|Thaa)(-|$)/i.test(locale);

/** The locale from the nearest `I18nProvider`, or the device's. */
export function useLocale(): { locale: string; direction: Direction } {
  const provided = useContext(I18nContext);
  const locale = provided ?? deviceLocale();
  return useMemo(() => ({ locale, direction: isRtlLocale(locale) ? "rtl" : "ltr" }), [locale]);
}

const extension = (locale: string, key: string) => locale.match(new RegExp(`-u(?:-[a-z0-9]{2,8})*?-${key}-([a-z0-9]{3,8}(?:-[a-z0-9]{3,8})?)`, "i"))?.[1]?.toLowerCase();
const baseOf = (locale: string) => locale.replace(/-u-.*$/i, "");
function regionOf(locale: string): string | undefined {
  return baseOf(locale).split("-").slice(1).find((part) => /^([A-Za-z]{2}|\d{3})$/.test(part))?.toUpperCase();
}

const KNOWN_CALENDARS = new Set(["gregory", "persian", "islamic-umalqura", "islamic-civil", "islamic-tbla", "buddhist", "japanese", "hebrew", "indian", "ethiopic", "ethioaa", "roc"]);
/** The calendar a locale names, or the one its region uses by default. Kept as a table so every engine agrees. */
export function calendarOf(locale: string): CalendarSystem {
  const named = extension(locale, "ca");
  if (named === "islamic") return "islamic-civil";
  if (named && KNOWN_CALENDARS.has(named)) return named as CalendarSystem;
  const language = languageOf(locale), region = regionOf(locale);
  if ((language === "fa" && (!region || region === "IR" || region === "AF")) || (language === "ps" && (!region || region === "AF"))) return "persian";
  if (language === "th" && (!region || region === "TH")) return "buddhist";
  if (language === "ar" && region === "SA") return "islamic-umalqura";
  return "gregory";
}

const LIKELY_REGION: Record<string, string> = {
  en: "US", fa: "IR", ar: "EG", he: "IL", ur: "PK", ps: "AF", de: "DE", fr: "FR", es: "ES", it: "IT", pt: "BR", nl: "NL",
  ru: "RU", uk: "UA", pl: "PL", tr: "TR", sv: "SE", da: "DK", nb: "NO", fi: "FI", cs: "CZ", el: "GR", hu: "HU", ro: "RO",
  ja: "JP", ko: "KR", zh: "CN", hi: "IN", bn: "BD", th: "TH", vi: "VN", id: "ID",
};
/** Hermes has no `Intl.Locale`, so a bare language gets its usual region for week rules. */
const withRegion = (locale: string) => {
  const base = baseOf(locale);
  if (regionOf(base)) return base;
  const region = LIKELY_REGION[languageOf(base)];
  return region ? `${base}-${region}` : base;
};

/* ── digits ── */

const DIGITS: Record<string, string> = { arab: "٠١٢٣٤٥٦٧٨٩", arabext: "۰۱۲۳۴۵۶۷۸۹", beng: "০১২৩৪৫৬৭৮৯", deva: "०१२३४५६७८९", mymr: "၀၁၂၃၄၅၆၇၈၉" };
const LATIN_ARABIC_REGIONS = new Set(["AE", "DZ", "EH", "LY", "MA", "TN"]);
export function numberingSystem(locale: string): string {
  const named = extension(locale, "nu");
  if (named) return named;
  const language = languageOf(locale);
  if (language === "fa" || language === "ps" || language === "ur" || language === "ckb") return "arabext";
  if (language === "ar") return LATIN_ARABIC_REGIONS.has(regionOf(locale) ?? "") ? "latn" : "arab";
  if (language === "bn") return "beng";
  if (language === "mr" || language === "ne") return "deva";
  if (language === "my") return "mymr";
  return "latn";
}
/** Rewrites Latin digits in the digits of the locale, `2026` to `۲۰۲۶` in Persian. */
export function localizeDigits(text: string, locale: string): string {
  const digits = DIGITS[numberingSystem(locale)];
  return digits ? text.replace(/\d/g, (digit) => digits[Number(digit)]!) : text;
}
export const formatNumber = (value: number, locale: string, minDigits = 1) => localizeDigits(String(value).padStart(minDigits, "0"), locale);
/** Latin digits out of anything a keyboard can type. */
export function toLatinDigits(text: string): string {
  return text.replace(/[^\d]/g, (char) => {
    for (const digits of Object.values(DIGITS)) {
      const at = digits.indexOf(char);
      if (at >= 0) return String(at);
    }
    return "";
  });
}

/* ── Intl, checked ── */

const formatters = new Map<string, Intl.DateTimeFormat | null>();
/** A formatter only when the engine really has this language and calendar. */
function intl(locale: string, calendar: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat | null {
  const key = `${locale}|${calendar}|${JSON.stringify(options)}`;
  const known = formatters.get(key);
  if (known !== undefined) return known;
  let made: Intl.DateTimeFormat | null = null;
  try {
    const formatter = new Intl.DateTimeFormat(`${baseOf(locale)}-u-ca-${calendar}-nu-latn`, { ...options, timeZone: "UTC" });
    const resolved = formatter.resolvedOptions();
    const sameCalendar = !resolved.calendar || resolved.calendar === calendar || (calendar === "gregory" && resolved.calendar === "gregorian");
    if (sameCalendar && languageOf(resolved.locale ?? locale) === languageOf(locale)) made = formatter;
  } catch { /* fall back to the tables */ }
  formatters.set(key, made);
  return made;
}

const utc = (date: CalendarDate) => date.toDate("UTC");

/* ── fallback names ── */

const MONTHS: Record<string, Record<string, string[]>> = {
  gregory: {
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    fa: ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"],
    ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  },
  persian: {
    en: ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"],
    fa: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"],
  },
  islamic: {
    en: ["Muharram", "Safar", "Rabiʻ I", "Rabiʻ II", "Jumada I", "Jumada II", "Rajab", "Shaʻban", "Ramadan", "Shawwal", "Dhuʻl-Qiʻdah", "Dhuʻl-Hijjah"],
    ar: ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"],
  },
};
const WEEKDAYS: Record<string, { long: string[]; short: string[]; narrow: string[] }> = {
  en: {
    long: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    short: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    narrow: ["S", "M", "T", "W", "T", "F", "S"],
  },
  fa: {
    long: ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"],
    short: ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"],
    narrow: ["ی", "د", "س", "چ", "پ", "ج", "ش"],
  },
  ar: {
    long: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
    short: ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"],
    narrow: ["ح", "ن", "ث", "ر", "خ", "ج", "س"],
  },
};
const DAY_PERIODS: Record<string, [string, string]> = { en: ["AM", "PM"], fa: ["ق.ظ.", "ب.ظ."], ar: ["ص", "م"] };

/** Month name from the tables alone. Exported for tests of the Hermes path. */
export function fallbackMonthName(calendar: string, month: number, locale: string): string {
  const family = calendar.startsWith("islamic") ? "islamic" : calendar === "persian" ? "persian" : ["gregory", "buddhist", "roc", "japanese"].includes(calendar) ? "gregory" : null;
  const names = family ? MONTHS[family]![languageOf(locale)] ?? MONTHS[family]!.en! : null;
  return names?.[month - 1] ?? formatNumber(month, locale);
}

export function monthName(date: CalendarDate, locale: string): string {
  const formatter = intl(locale, date.calendar.identifier, { month: "long" });
  if (formatter) {
    try { return formatter.format(utc(date)); } catch { /* table */ }
  }
  return fallbackMonthName(date.calendar.identifier, date.month, locale);
}

export type WeekdayStyle = "narrow" | "short" | "long";
/** Name of a day, 0 for Sunday. */
export function weekdayName(day: number, locale: string, style: WeekdayStyle): string {
  const formatter = intl(locale, "gregory", { weekday: style });
  if (formatter) {
    // 1 January 2023 was a Sunday.
    try { return formatter.format(new Date(Date.UTC(2023, 0, 1 + day))); } catch { /* table */ }
  }
  return (WEEKDAYS[languageOf(locale)] ?? WEEKDAYS.en!)[style][day]!;
}

/** Offset of a date from the first day of its week, 0 to 6. */
export const dayOfWeek = (date: CalendarDate, locale: string, firstDayOfWeek?: FirstDay) => getDayOfWeek(date, withRegion(locale), firstDayOfWeek);
export type FirstDay = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
const DAY_NAMES: FirstDay[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
/** Sunday-based indexes of the week's columns, in reading order. */
export function weekColumns(sample: CalendarDate, locale: string, firstDayOfWeek?: FirstDay): number[] {
  const offset = dayOfWeek(sample, locale, firstDayOfWeek);
  const sunday = (utc(sample).getUTCDay() - offset + 7) % 7;
  return DAY_NAMES.map((_, index) => (sunday + index) % 7);
}

/** `Thursday, December 24, 2026`: what a screen reader says for a day. */
export function spokenDate(date: CalendarDate, locale: string): string {
  const formatter = intl(locale, date.calendar.identifier, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  if (formatter) {
    try { return localizeDigits(formatter.format(utc(date)), locale); } catch { /* compose */ }
  }
  const weekday = weekdayName(utc(date).getUTCDay(), locale, "long"), month = monthName(date, locale);
  const day = formatNumber(date.day, locale), year = formatNumber(date.year, locale);
  return languageOf(locale) === "en" ? `${weekday}, ${month} ${day}, ${year}` : `${weekday} ${day} ${month} ${year}`;
}

export type DatePart = "year" | "month" | "day";
export type FieldToken = { type: DatePart | "hour" | "minute" | "second" | "dayPeriod" } | { type: "literal"; text: string };

const YMD = new Set(["fa", "ps", "zh", "ja", "ko", "hu", "lt", "mn", "sv"]);
const DOTTED = new Set(["de", "ru", "uk", "pl", "cs", "fi", "nb", "da", "tr", "ro", "hu"]);
/** Order and separators of a typed date, as the locale writes it. */
export function dateTokens(locale: string, calendar: Calendar): FieldToken[] {
  const formatter = intl(locale, calendar.identifier, { year: "numeric", month: "2-digit", day: "2-digit" });
  if (formatter && typeof formatter.formatToParts === "function") {
    try {
      const tokens: FieldToken[] = [];
      for (const part of formatter.formatToParts(new Date(Date.UTC(2023, 10, 22)))) {
        if (part.type === "year" || part.type === "month" || part.type === "day") tokens.push({ type: part.type });
        // Bidi marks and era names are noise in a field of three numbers.
        else if (part.type === "literal" && tokens.length && tokens.length < 5) tokens.push({ type: "literal", text: part.value.replace(/[\u200e\u200f\u061c]/g, "") || "/" });
      }
      while (tokens.at(-1)?.type === "literal") tokens.pop();
      if (tokens.filter((token) => token.type !== "literal").length === 3) return tokens;
    } catch { /* table */ }
  }
  const language = languageOf(locale), separator = DOTTED.has(language) ? "." : "/";
  const order: DatePart[] = YMD.has(language) ? ["year", "month", "day"] : regionOf(withRegion(locale)) === "US" ? ["month", "day", "year"] : ["day", "month", "year"];
  return order.flatMap((type, index): FieldToken[] => (index ? [{ type: "literal", text: separator }, { type }] : [{ type }]));
}

const TWELVE_HOUR_REGIONS = new Set(["US", "CA", "AU", "NZ", "IN", "PH", "EG", "SA", "PK", "BD", "MY", "CO", "MX", "KR", "AE"]);
export function hourCycleOf(locale: string): 12 | 24 {
  const named = extension(locale, "hc");
  if (named) return named === "h11" || named === "h12" ? 12 : 24;
  try {
    const resolved = new Intl.DateTimeFormat(baseOf(locale), { hour: "numeric" }).resolvedOptions();
    if (languageOf(resolved.locale ?? locale) === languageOf(locale)) {
      if (typeof resolved.hour12 === "boolean") return resolved.hour12 ? 12 : 24;
      if (resolved.hourCycle) return resolved.hourCycle === "h11" || resolved.hourCycle === "h12" ? 12 : 24;
    }
  } catch { /* table */ }
  return TWELVE_HOUR_REGIONS.has(regionOf(withRegion(locale)) ?? "") ? 12 : 24;
}

const periods = new Map<string, [string, string]>();
/** The words for before and after noon. */
export function dayPeriods(locale: string): [string, string] {
  const known = periods.get(locale);
  if (known) return known;
  let found: [string, string] = DAY_PERIODS[languageOf(locale)] ?? DAY_PERIODS.en!;
  const formatter = intl(locale, "gregory", { hour: "numeric", hour12: true });
  if (formatter && typeof formatter.formatToParts === "function") {
    try {
      const read = (hour: number) => formatter.formatToParts(new Date(Date.UTC(2023, 0, 1, hour))).find((part) => part.type === "dayPeriod")?.value;
      const am = read(9), pm = read(21);
      if (am && pm && am !== pm) found = [am, pm];
    } catch { /* table */ }
  }
  periods.set(locale, found);
  return found;
}

/* ── resolved locale for one component ── */

export interface DateLocale {
  /** Full tag, calendar included. */
  locale: string;
  direction: Direction;
  calendar: Calendar;
  /** The app set this locale, so it also decides the layout direction. */
  explicit: boolean;
}

/**
 * A `locale` prop or an `I18nProvider` decides language, calendar, digits and
 * direction. Without either, the device language is used and the layout keeps
 * the direction of the theme around it.
 */
export function useDateLocale(localeProp?: string, calendar?: CalendarSystem): DateLocale {
  const provided = useContext(I18nContext);
  const surrounding = useDirection();
  const chosen = localeProp ?? provided;
  return useMemo(() => {
    const locale = resolveLocale(chosen ?? deviceLocale(), calendar);
    return {
      locale,
      direction: chosen ? (isRtlLocale(locale) ? "rtl" : "ltr") : surrounding,
      calendar: createCalendar(calendarOf(locale)),
      explicit: !!chosen,
    };
  }, [chosen, calendar, surrounding]);
}

export interface LocaleViewProps {
  at: DateLocale;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** A view whose content is laid out in the direction of the locale, and whose descendants resolve the same locale. */
export function LocaleView({ at, style, children }: LocaleViewProps) {
  const surrounding = useDirection();
  const body = at.explicit ? <I18nContext.Provider value={at.locale}>{children}</I18nContext.Provider> : children;
  if (at.direction === surrounding) return <View style={style}>{body}</View>;
  return <ThemeScope dir={at.direction} style={style}>{body}</ThemeScope>;
}
