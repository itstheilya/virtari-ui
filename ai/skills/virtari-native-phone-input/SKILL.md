---
name: virtari-native-phone-input
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-phone-input in a React Native or Expo app. Phone number field with a searchable country sheet, formatting while typing and an E.164 result."
---

# @virtari-packages/native-phone-input

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-phone-input`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-phone-input`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-phone-input`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- onChange receives { country, national, e164, isValid }. Send e164 to the server. It is null until the number is complete and valid.
- value takes E.164 or a national number. In a controlled field store e164 ?? national. Storing e164 alone would empty the field while a number is being typed.
- Set defaultCountry for the people you expect, and preferredCountries to pin a few to the top of the sheet. allowedCountries limits the sheet, and numbers from other countries are then never valid.
- A number that starts with + picks its country, and turns into the national form once it is complete. Countries that share a calling code switch when the number shows which one it is.
- The country list opens as a bottom sheet that can be pulled down in a compact window, as a popover at the country button in a medium or expanded one, and as a centred panel in a short one. Its search understands names in English, Persian, Arabic and the country's own language, ISO codes and calling codes. Return picks the first result. The search survives a turn of the device and starts empty on the next visit.
- locale (en, fa or ar) sets the language of the country names and built-in words. It does not follow the phone's language by itself. labels replaces single words.
- Persian and Arabic digits become 0 to 9 unless normalizeDigits is off. The number reads left to right in every language and starts next to the country.
- PhoneInputCountrySelect works alone, usePhoneInput gives the state without the looks, and toE164 and isValidPhone answer at once instead of with a promise as on the web.

## Known limits and mistakes to avoid

- Do not show an error while the number is still being typed. Wait for onBlur, then check isValid.
- isValid means the number fits the country's numbering plan. It does not mean that it exists or can receive a text.
- Flags come from native-flag: the system's emoji, or a drawing given to registerFlags. Some Android builds and Windows browsers show two letters instead, so the calling code is always beside them.
- Calling codes come from libphonenumber, so Jamaica shows +1 and not +1876 as on the web. The area code is part of the number.

Related package IDs: `native-fieldset`, `native-input`, `native-otp-input`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
