---
name: virtari-native-language-picker
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-language-picker in a React Native or Expo app. Language choice in a sheet with search, from a catalog of about 240 languages and regional variants, with names in English, Persian, Arabic and the language itself."
---

# @virtari-packages/native-language-picker

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-language-picker`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-language-picker`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-language-picker`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use value, defaultValue and onChange with BCP 47 tags such as fa or pt-BR. Pass locales with the languages your app is translated into. The full catalog is for content, not for app settings.
- preferredLocales moves a few to the top. A tag whose region is not listed takes its language's name and keeps its own tag.
- uiLocale sets the language of the names and built-in words: en, fa or ar. It follows the device by default. The whole catalog is sorted in that language.
- People find a language by its name in English, Persian, Arabic or itself, and by its tag.
- showNativeName adds the name in its own script. Fields smaller than md show one line, and the list always shows both.
- Inside a field the picker takes its name, error and disabled state from there. Elsewhere pass accessibilityLabel.
- LanguageLabel shows the current language in a header or a settings row. LanguagePickerOption, languages, languagesByLocale and localeToFlag help with a list of your own.
- The choice applies when it is tapped. The web's drawer with Apply and Cancel, and its overlay, align and drawerDirection props, do not exist here.
- The list is a bottom sheet in a compact window, a popover at the field in a medium or expanded one and a centred panel in a short one, as in Select.

## Known limits and mistakes to avoid

- The picker does not change the app's language, direction or messages. Do that in onChange.
- A flag stands for a country, not a language. It is decoration next to the name. Languages without a country show a globe.
- The catalog adds about 17 KB of text to the app, whatever you pass in locales.

Related package IDs: `native-select`, `native-flag`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
