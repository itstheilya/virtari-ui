import { hasFlag, type CountryCode } from "@virtari-packages/native-flag";
import { LANGUAGE_TABLE } from "./table";

export interface LanguageEntry {
  /** BCP 47 tag, such as `fa` or `pt-BR`. */
  locale: string;
  /** Null where no country stands for the language. */
  flag: CountryCode | null;
  english: string;
  native: string;
  names: { en: string; fa: string; ar: string };
}

/** Sorted by English name, regional variants after their language. */
export const languages: readonly LanguageEntry[] = LANGUAGE_TABLE.split("\n").map((line) => {
  const [locale = "", flag = "", english = "", native = "", fa, ar] = line.split("|");
  return { locale, flag: hasFlag(flag) ? flag : null, english, native, names: { en: english, fa: fa || english, ar: ar || english } };
});

export const languagesByLocale: Readonly<Record<string, LanguageEntry>> = Object.fromEntries(languages.map((entry) => [entry.locale, entry]));
export const LOCALE_TO_FLAG: Readonly<Record<string, CountryCode | null>> = Object.fromEntries(languages.map((entry) => [entry.locale, entry.flag]));

/** The entry for a tag, or for its language when the region is not listed. */
export function resolveLanguage(locale?: string | null): LanguageEntry | null {
  if (!locale) return null;
  const tag = locale.replace(/_/g, "-");
  return languagesByLocale[tag] ?? languagesByLocale[tag.split("-")[0]!.toLowerCase()] ?? null;
}
export const localeToFlag = (locale: string): CountryCode | null => resolveLanguage(locale)?.flag ?? null;
