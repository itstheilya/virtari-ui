---
name: virtari-native-fonts
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-fonts in a React Native or Expo app. The Virtari typefaces for React Native: Geist, Geist Mono, Vazirmatn for Persian and Readex Pro for Arabic, chosen by language and loaded with expo-font."
---

# @virtari-packages/native-fonts

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-fonts`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-fonts`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Optional. An app that keeps the system font, or loads its own, does not install it. It holds names and a loader and no font file: the files come from @expo-google-fonts/geist, geist-mono, vazirmatn and readex-pro, which the app installs only for the typefaces it uses.
- geist, geistMono, vazirmatn and readexPro are family names. One name serves weights 400, 500, 600 and 700, and fontWeight from theme.type() picks the file: <VirtariProvider fonts={{ sans: geist, mono: geistMono }}>.
- fontsFor(language) picks the pair: Readex Pro for ar, Vazirmatn for fa, Geist for every other language, Geist Mono for code. Regional tags such as ar-EG count. It goes by language, not direction, because Persian is also right-to-left.
- Import each weight by itself, import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular", and pass them to the hook: const fonts = useVirtariFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold, GeistMono_400Regular }, language), then <VirtariProvider fonts={fonts}>. Metro ships exactly the files imported.
- Text is never hidden while fonts load. The hook leaves a family out until it is ready, so text starts in the system font and changes face once. A failed load keeps the system font and warns in development.
- The hook loads only the families the language needs. With Latin, Persian and Arabic files all passed, Readex Pro is loaded only while the language is ar. A value may be a URL instead of a module, and then the file is downloaded only for that language and is not in the app at all.
- To have no change of face on a phone, embed the files with the expo-font config plugin in a development or store build: list the .ttf paths under ios.fonts, and under android.fonts one object per family, { fontFamily: "Geist", fontDefinitions: [{ path, weight: 400 }, …] }. An embedded family is ready in the first render; the hook does not load it again, and fonts={fontsFor(language)} works without the hook.
- Four weights weigh 363 kB for Geist, 406 kB for Geist Mono, 508 kB for Vazirmatn and 401 kB for Readex Pro, uncompressed. Code needs only GeistMono_400Regular, 101 kB. A weight that is not loaded is drawn from the nearest one that is, which Android may thicken by itself.
- For an Arabic passage inside an app in another language, wrap it: <ThemeScope fonts={{ sans: readexPro }}>, with the Readex Pro files loaded.
- All four typefaces are under the SIL Open Font License 1.1. An app that ships the files keeps their copyright notices and the license text, which each @expo-google-fonts package carries as LICENSE_FONT.

## Known limits and mistakes to avoid

- Import a weight from its own folder. import { Geist_400Regular } from "@expo-google-fonts/geist" makes Metro ship all eighteen files of the family, about 1.6 MB.
- React Native takes one family for a Text and has no per-script fallback list, unlike the web. Geist and Geist Mono have no Arabic-script letters, so Persian or Arabic inside a Latin-language app is drawn by the system's Arabic font.
- Latin letters and digits in a Persian app come from Vazirmatn and in an Arabic app from Readex Pro, not from Geist as on the web. Both have their own Latin.
- Readex Pro has no Persian letters or Persian digits, so never use it for fa. A Persian word in an Arabic app takes those letters from the system font, in the middle of the word.
- Only ar and fa change the typeface. Urdu, Kurdish, Pashto, Hebrew and every other language get Geist, with their own letters from the system.
- Name each file as its package does, such as Vazirmatn_500Medium. fontFamilies and the hook throw on a name they cannot place.
- Loading several weights under one family needs expo-font 58.0.1 or later. On Android before 10 a family loaded at run time has only its regular weight; an embedded family has all of them.
- The config plugin does nothing in Expo Go or in a browser. Keep the hook for those.
- A bundled file is in the app for every user, whatever the language. Only a URL keeps the Arabic files off a phone that never shows Arabic.

Related package IDs: `native-core`, `native-text`, `native-code`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
