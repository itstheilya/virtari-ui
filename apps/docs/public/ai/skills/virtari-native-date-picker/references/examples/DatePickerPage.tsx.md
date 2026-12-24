# Original documentation page

Source ID: `native/apps/example/src/pages/DatePickerPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import {
  Calendar, CalendarDate, CalendarDateTime, DateField, DatePicker, DatePickerPresets, DateRangePicker, DateRangePickerPresets, I18nProvider,
  RangeCalendar, Time, TimeField, getLocalTimeZone, isWeekend, today,
  type DatePickerAppearance, type DatePickerSize, type DateRange, type DateValue,
} from "@virtari-packages/native-date-picker";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const SIZES: DatePickerSize[] = ["xs", "sm", "md", "lg", "xl"];
const APPEARANCES: DatePickerAppearance[] = ["soft", "outline", "filled", "ghost"];

export function DatePickerPage() {
  const theme = useTheme();
  const now = today(getLocalTimeZone());
  const [date, setDate] = useState<DateValue | null>(new CalendarDate(2026, 12, 24));
  const [meeting, setMeeting] = useState<DateValue | null>(new CalendarDateTime(2026, 12, 28, 9, 30));
  const [stay, setStay] = useState<DateRange | null>(null);
  const [span, setSpan] = useState<DateRange | null>({ start: new CalendarDate(2026, 12, 8), end: new CalendarDate(2026, 12, 17) });
  const [day, setDay] = useState<DateValue | null>(new CalendarDate(2026, 12, 24));
  const [persian, setPersian] = useState<DateValue | null>(new CalendarDate(2026, 12, 24));
  const stack = { gap: theme.spacing.slotGap };
  const booked = (value: DateValue) => value.day >= 14 && value.day <= 16;

  return (
    <>
      <Demo title="Date picker" description="Opens in a sheet. Swipe the month sideways, tap the month or the year for a wheel.">
        <View style={stack}>
          <DatePicker label="Due date" description="We remind you the day before." value={date} onChange={setDate} />
          <DatePicker label="Meeting" value={meeting} onChange={setMeeting} hourCycle={12} />
          <DatePicker
            label="Start"
            defaultValue={now}
            presets={({ value, setValue }) => (
              <DatePickerPresets
                value={value}
                onSelect={setValue}
                presets={[
                  { id: "today", label: "Today", value: now },
                  { id: "tomorrow", label: "Tomorrow", value: now.add({ days: 1 }) },
                  { id: "week", label: "In a week", description: "Same weekday", value: now.add({ weeks: 1 }) },
                ]}
              />
            )}
          />
        </View>
      </Demo>

      <Demo title="Date range picker" description="Tap the first and the last day, or hold a day and drag.">
        <View style={stack}>
          <DateRangePicker
            label="Stay"
            description="The 14th to the 16th are taken, and days before today cannot be booked."
            value={stay}
            onChange={setStay}
            minValue={now}
            isDateUnavailable={booked}
          />
          <DateRangePicker
            label="Report period"
            defaultValue={{ start: now.subtract({ days: 6 }), end: now }}
            presets={({ value, setValue }) => (
              <DateRangePickerPresets
                value={value}
                onSelect={setValue}
                presets={[
                  { id: "7", label: "Last 7 days", value: { start: now.subtract({ days: 6 }), end: now } },
                  { id: "30", label: "Last 30 days", value: { start: now.subtract({ days: 29 }), end: now } },
                  { id: "month", label: "This month", value: { start: now.set({ day: 1 }), end: now } },
                ]}
              />
            )}
          />
        </View>
      </Demo>

      <Demo title="Calendar">
        <Calendar accessibilityLabel="Appointment" value={day} onChange={setDay} isDateUnavailable={(value) => isWeekend(value, "en-US")} />
      </Demo>

      <Demo title="Range calendar">
        <RangeCalendar accessibilityLabel="Trip" value={span} onChange={setSpan} />
        <Text size="2" tone="muted">{span ? `${span.start.toString()} to ${span.end.toString()}` : "Nothing chosen"}</Text>
      </Demo>

      <Demo title="Date field and time field" description="Tap a segment and type. The clock opens wheels.">
        <View style={stack}>
          <DateField label="Date of birth" isRequired />
          <DateField label="Departure" defaultValue={new CalendarDateTime(2026, 12, 24, 18, 5)} hourCycle={24} />
          <TimeField label="Alarm" defaultValue={new Time(7, 30)} hourCycle={12} />
          <TimeField label="Lap" defaultValue={new Time(0, 4, 12)} granularity="second" hourCycle={24} showPicker={false} />
        </View>
      </Demo>

      <Demo title="Persian calendar" description="Jalali months, Persian digits and right-to-left, whatever the app's own direction is.">
        <I18nProvider locale="fa-IR">
          <View style={stack}>
            <DatePicker label="تاریخ" value={persian} onChange={setPersian} labels={{ title: "انتخاب تاریخ", cancel: "انصراف", apply: "تأیید" }} />
            <Calendar accessibilityLabel="تقویم" value={persian} onChange={setPersian} />
            <TimeField label="ساعت" defaultValue={new Time(16, 45)} hourCycle={12} />
          </View>
        </I18nProvider>
      </Demo>

      <Demo title="Sizes">
        <View style={stack}>
          {SIZES.map((size) => <DatePicker key={size} accessibilityLabel={`Size ${size}`} size={size} defaultValue={new CalendarDate(2026, 12, 24)} />)}
        </View>
      </Demo>

      <Demo title="Appearance">
        <View style={stack}>
          {APPEARANCES.map((appearance) => <DatePicker key={appearance} label={appearance} appearance={appearance} defaultValue={new CalendarDate(2026, 12, 24)} />)}
        </View>
      </Demo>

      <Demo title="States">
        <View style={stack}>
          <DatePicker label="Empty" />
          <DatePicker label="Invalid" invalid errorMessage="Pick a day that has not passed." defaultValue={new CalendarDate(2020, 1, 1)} />
          <DatePicker label="Disabled" isDisabled defaultValue={new CalendarDate(2026, 12, 24)} />
          <DatePicker label="Read only" isReadOnly defaultValue={new CalendarDate(2026, 12, 24)} />
          <TimeField label="Opening hours" defaultValue={new Time(22, 15)} minValue={new Time(9)} maxValue={new Time(18)} errorMessage="We are open from 9 to 18." hourCycle={24} />
        </View>
      </Demo>
    </>
  );
}

```
