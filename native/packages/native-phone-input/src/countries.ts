import { rows } from "./generated/countries";

/** ISO 3166-1 alpha-2, in lower case. */
export type CountryCode = (typeof rows)[number][0];
export type PhoneLocale = "en" | "fa" | "ar";

export interface CountryEntry {
  code: CountryCode;
  dialCode: string;
  names: { en: string; fa: string; ar: string; native: string };
  /** 0 is the main country of a shared calling code. */
  priority: number;
}

export const countries: readonly CountryEntry[] = (rows as readonly (readonly [CountryCode, string, number, string, string, string, string?])[])
  .map(([code, dial, priority, en, fa, ar, native = en]) => ({ code, dialCode: `+${dial}`, priority, names: { en, fa, ar, native } }));

export const countriesByCode: Readonly<Record<string, CountryEntry>> = Object.fromEntries(countries.map((entry) => [entry.code, entry]));

export const dialCodeToCountries: Readonly<Record<string, readonly CountryEntry[]>> = (() => {
  const map: Record<string, CountryEntry[]> = {};
  for (const entry of countries) (map[entry.dialCode] ??= []).push(entry);
  for (const list of Object.values(map)) list.sort((a, b) => a.priority - b.priority);
  return map;
})();

/** The flag emoji: two regional indicator letters. */
export const flagEmoji = (code: string) => String.fromCodePoint(...[...code.toUpperCase()].map((letter) => 0x1f1a5 + letter.charCodeAt(0)));

const sorted = new Map<PhoneLocale, readonly CountryEntry[]>();
const alphabetical = (locale: PhoneLocale) => {
  let list = sorted.get(locale);
  if (!list) sorted.set(locale, (list = [...countries].sort((a, b) => a.names[locale].localeCompare(b.names[locale], locale))));
  return list;
};

/** Preferred countries first, then the allowed ones in the order given, or all of them by name. `pinned` counts the preferred. */
export function orderedCountries(locale: PhoneLocale, preferred: readonly CountryCode[] = [], allowed?: readonly CountryCode[]) {
  const known = (codes: readonly CountryCode[]) => [...new Set(codes)].flatMap((code) => countriesByCode[code] ?? []);
  const usable = allowed ? known(allowed) : alphabetical(locale);
  const list = usable.length ? usable : [countriesByCode.us!];
  const first = known(preferred).filter((entry) => list.includes(entry));
  return { list: [...first, ...list.filter((entry) => !first.includes(entry))], pinned: first.length < list.length ? first.length : 0 };
}

/* One spelling for letters people type in different ways: accents, and Arabic and Persian forms. */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/[أإآٱ]/g, "ا").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ه").replace(/\u200c/g, " ").trim();

const words = new Map<string, string[]>();
const wordsOf = ({ code, names }: CountryEntry) => {
  let list = words.get(code);
  if (!list) words.set(code, (list = [names.en, names.fa, names.ar, names.native].map(fold)));
  return list;
};

/** Finds by name in any of the languages, ISO code or calling code. Names that start with the query come first. */
export function searchCountries(list: readonly CountryEntry[], query: string) {
  const q = fold(query);
  if (!q) return list;
  if (/^\+?\d+$/.test(q)) {
    const digits = `+${q.replace("+", "")}`;
    return list.filter((entry) => entry.dialCode.startsWith(digits)).sort((a, b) => a.dialCode.length - b.dialCode.length || a.priority - b.priority);
  }
  const rank = (entry: CountryEntry) => {
    const names = wordsOf(entry);
    if (entry.code === q || names.some((name) => name.startsWith(q))) return 0;
    if (names.some((name) => name.includes(` ${q}`))) return 1;
    return names.some((name) => name.includes(q)) ? 2 : 3;
  };
  return list.map((entry) => ({ entry, rank: rank(entry) })).filter((item) => item.rank < 3).sort((a, b) => a.rank - b.rank).map((item) => item.entry);
}
