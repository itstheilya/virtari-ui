/*
 * The Virtari typefaces for React Native: Geist for Latin, Geist Mono for code, Vazirmatn for
 * Persian and Readex Pro for Arabic. This file holds names and a loader, and no font file: an app
 * imports each weight it wants from `@expo-google-fonts/<family>/<weight>`, so Metro ships only
 * those. Nothing here may import a font file or an `@expo-google-fonts` package.
 */
import { useEffect, useState } from "react";
import { FontDisplay, isLoaded, loadAsync, type FontFaceDefinition, type FontFamilyDefinition, type FontSource } from "expo-font";

/** Latin text. It has no Arabic-script letters. */
export const geist = "Geist";
/** Code. Latin only. */
export const geistMono = "Geist Mono";
/** Persian. It draws Latin letters and both sets of digits too. */
export const vazirmatn = "Vazirmatn";
/** Arabic. It draws Latin letters too, and has none of the Persian letters (پ چ ژ گ ک ی) or Persian digits. */
export const readexPro = "Readex Pro";

/** What `fonts` on `VirtariProvider` and `ThemeScope` takes. */
export interface VirtariFonts {
  sans?: string;
  mono?: string;
}

/**
 * The typefaces for an app language: Readex Pro for `ar`, Vazirmatn for `fa`, Geist for every other, and Geist Mono for code.
 * A regional tag such as `ar-EG` or `fa_IR` counts. Arabic goes by language, not direction: Persian is also right-to-left.
 */
export function fontsFor(language?: string | null): Required<VirtariFonts> {
  const primary = (language ?? "").trim().toLowerCase().split(/[-_]/)[0];
  return { sans: primary === "ar" ? readexPro : primary === "fa" ? vazirmatn : geist, mono: geistMono };
}

/** Font files by their `@expo-google-fonts` name, such as `{ Geist_400Regular, Geist_600SemiBold }`. A value is whatever `expo-font` loads: a module, an `Asset` or a URL. */
export type FontFiles = Readonly<Record<string, FontSource>>;

const FAMILIES: Readonly<Record<string, string>> = { Geist: geist, GeistMono: geistMono, Vazirmatn: vazirmatn, ReadexPro: readexPro };
const FILE = /^([A-Za-z]+)_([1-9]00)[A-Za-z]+?(_Italic)?$/;

/**
 * Groups files into one family per typeface, each weight a face of it, in the form `loadAsync` of `expo-font` takes.
 * One name then serves every weight, and `fontWeight` picks the file.
 */
export function fontFamilies(files: FontFiles): FontFamilyDefinition[] {
  const faces = new Map<string, FontFaceDefinition[]>();
  for (const [name, path] of Object.entries(files)) {
    const match = FILE.exec(name);
    const family = match?.[1] ? FAMILIES[match[1]] : undefined;
    if (!match || !family) throw new Error(`"${name}" is not a Virtari font file. Name each file as its @expo-google-fonts package does, such as Geist_400Regular, GeistMono_400Regular, Vazirmatn_500Medium or ReadexPro_700Bold.`);
    const list = faces.get(family) ?? [];
    // `swap` is for the browser, which would otherwise hide the text while the file downloads.
    list.push({ path, weight: Number(match[2]), style: match[3] ? "italic" : "normal", display: FontDisplay.SWAP });
    faces.set(family, list);
  }
  return [...faces].map(([fontFamily, fontDefinitions]) => ({ fontFamily, fontDefinitions: fontDefinitions.sort((a, b) => Number(a.weight) - Number(b.weight)) }));
}

/**
 * Loads the files the language needs and returns `fonts` for the provider.
 *
 * Until a family is ready its key is absent, so text is drawn in the system font and is never hidden;
 * it changes face once, when the load ends. A family that the `expo-font` config plugin embedded is ready
 * in the first render and is not loaded again. A family for another language is left alone, so the
 * Arabic files load only while the language is Arabic. A failed load leaves the system font in place.
 */
export function useVirtariFonts(files: FontFiles, language?: string | null): VirtariFonts {
  const wanted = fontsFor(language);
  const needed = fontFamilies(files).filter((entry) => (entry.fontFamily === wanted.sans || entry.fontFamily === wanted.mono) && !isLoaded(entry.fontFamily));
  const pending = needed.map((entry) => entry.fontFamily).join("\n");
  const [, settle] = useState(0);

  useEffect(() => {
    if (!needed.length) return;
    let live = true;
    const done = () => { if (live) settle((count) => count + 1); };
    // One call per family: a family that fails does not hold back the other.
    for (const entry of needed) loadAsync([entry]).then(done, (error: unknown) => { if (__DEV__) console.warn(`Virtari could not load ${entry.fontFamily}; text stays in the system font.`, error); });
    return () => { live = false; };
    // Keyed by the missing names, because `files` is a new object on every render.
  }, [pending]);

  const sans = isLoaded(wanted.sans), mono = isLoaded(wanted.mono);
  return { ...(sans ? { sans: wanted.sans } : null), ...(mono ? { mono: wanted.mono } : null) };
}
