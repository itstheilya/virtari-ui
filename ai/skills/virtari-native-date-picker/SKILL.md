---
name: virtari-native-date-picker
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-date-picker in a React Native or Expo app. Calendar, range calendar, typed date and time fields, and date pickers that open in a bottom sheet, in any calendar system of @internationalized/date."
---

# @virtari-packages/native-date-picker

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-date-picker`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-date-picker`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-date-picker`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Values are CalendarDate, CalendarDateTime, ZonedDateTime and Time from @internationalized/date, re-exported here. onChange reports the same type and calendar as the value you passed, or a Gregorian CalendarDate when the control started empty; pass placeholderValue to decide the type and calendar of an empty control.
- Prop names follow the web package: value, defaultValue, onChange, minValue, maxValue, isDateUnavailable, isDisabled, isReadOnly, isRequired, isInvalid or invalid, granularity, hourCycle, size, appearance, calendar, locale, label, description, errorMessage. aria-label is accessibilityLabel and className is style.
- DatePicker and DateRangePicker show a read-only field that is one button. The date is chosen in a sheet and kept only on Apply; Cancel, back, Escape, a tap outside or pulling the sheet down drops it. shouldCloseOnSelect takes a tapped day at once when no time is picked.
- The sheet follows the window. In a compact one it is a bottom sheet. In a medium or expanded one it opens as a popover at the field, as wide as a calendar. In a short one, such as a phone on its side, it uses the whole height: the calendar scrolls and the title, Cancel and Apply stay in reach. A chosen day and the step it is on survive a turn of the device.
- Months follow the finger: swipe the grid sideways, or use the arrows. Tapping the month or the year in the heading swaps the grid for a wheel.
- In RangeCalendar and DateRangePicker a range is two taps, in either order, or one gesture: hold a day for a moment and drag. Holding an end of an existing range moves that end. The two taps are the accessible route.
- With granularity hour, minute or second the sheet shows a Time row that turns the sheet to momentum wheels. Set time returns to the calendar, Apply then keeps date and time together. defaultTimeValue seeds the time, otherwise it is now.
- DateField and TimeField are segments: tap one and type on the number pad, typing moves on by itself, backspace empties a segment and then steps back. Each segment is an adjustable control for screen readers. TimeField's clock button opens the wheels; showPicker={false} removes it and onTriggerPress replaces it.
- Wrap a subtree in I18nProvider locale="fa-IR" or pass locale to one component. An explicit locale decides language, calendar, digits and layout direction together, so a Persian picker is right-to-left with Jalali months and Persian digits inside a left-to-right app. Without one the device language is used and direction follows the theme. calendar="persian" changes only the calendar.
- Every built-in word has a labels prop with English defaults: Calendar takes CalendarLabels, DateField SegmentLabels, TimeField TimeFieldLabels, and the pickers PickerLabels with nested calendar, segments and wheels. Month and weekday names come from the locale.
- presets takes DatePickerPresets or DateRangePickerPresets, or a function that receives the sheet's value and setValue. They are a radio group, and choosing one moves the calendar to that month.
- Inside a Field the controls read label, hint, invalid, required, disabled and read-only through useFieldControl. Their own label, description and errorMessage props work without one.
- ScrollWheel is exported for other pickers: values, value, formatValue, onChange. It reports the value it is heading for when the finger lifts, and is one adjustable element with increment and decrement actions.
- Calendar with apiRef, onViewChange and hideInternalActions lets a parent draw its own confirm bar for the month and year wheels, as the pickers do.
- In liquid glass DateField, TimeField and the picker's field are clear glass, except with appearance ghost.

## Known limits and mistakes to avoid

- Not on native: overlayMode, mobilePresentation and mobileSizeMode (the picker chooses between a bottom sheet, a popover and a panel by the window), visibleDuration and pageBehavior (one month at a time), appearance on Calendar, showTimePicker, hideTimeZone, autoFocus, name, form, validationBehavior, FieldSegment. onTriggerClick is onTriggerPress.
- Hermes has only part of Intl. Month names, weekday names, AM and PM and the order of the date segments use Intl when the engine really has the language and calendar, and otherwise built-in tables: English, Persian and Arabic names for the Gregorian, Persian and Islamic calendars. Any other calendar without Intl support shows month numbers.
- Digits are mapped by the library, not Intl: Persian, Arabic, Bengali, Devanagari and Myanmar digits follow the locale, everything else is Latin. Add -u-nu-latn to a locale to force Latin digits.
- The default calendar of a locale comes from a short table (fa and ps: Persian, th-TH: Buddhist, ar-SA: Umm al-Qura), not from the device. Name it with the calendar prop or -u-ca- in the locale for anything else.
- There is no era segment. Calendars with eras, Japanese for one, take a typed year in the calendar's latest era.
- DateField reports a date for every digit of the year once day and month are filled, as the web does, so 2, 20, 202 and 2026 each call onChange. Validate on blur or submit, not per change.
- A time zone is never shown. A ZonedDateTime keeps its zone through an edit.
- minValue and maxValue disable days in a calendar and mark a typed field invalid; they do not stop typing. Show errorMessage for that case.
- The calendar always reserves six week rows so the sheet does not change height between months.
- The time fields do not close the range picker's gap: start and end times are not checked against each other on the same day.
- Do not put a picker's sheet content inside your own ScrollView or pan handler; the wheels and the month swipe are gestures of their own. The sheet scrolls by itself only when its content is taller than the room.
- Days are buttons and the pages beside the current month are hidden from screen readers. There is no arrow-key grid navigation; with a hardware keyboard Tab walks the days.

Related package IDs: `native-button`, `native-fieldset`, `native-drawer`, `native-select`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
