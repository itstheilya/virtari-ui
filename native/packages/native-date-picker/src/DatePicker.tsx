import { useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { GregorianCalendar, type Time } from "@internationalized/date";
import { readableText, useFieldControl, useTheme } from "@virtari-packages/native-core";
import { useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { Calendar, type CalendarHandle, type CalendarView } from "./Calendar";
import { FIELD_SIZES, type DatePickerAppearance, type DatePickerSize } from "./DatePicker.tokens";
import { PickerActions, PickerSheet } from "./PickerSheet";
import { FieldShell, StaticSegments } from "./Segments";
import { TimePickerEditor } from "./TimeField";
import { dayOf, hasTime, nowAsTime, shapeValue, timeOf, type CalendarSystem, type DateValue, type Granularity, type TimeValue } from "./date-utils";
import { LocaleView, hourCycleOf, spokenDate, useDateLocale, type FirstDay } from "./i18n";
import { CALENDAR_LABELS } from "./Calendar";
import { PICKER_LABELS, type PickerLabels } from "./labels";
import { PickerTrigger, TimeRow } from "./picker-parts";
import { SEGMENT_LABELS, buildSegments, fieldTokens, partsOfDate, timeText } from "./segments";

export interface DatePickerPresetRenderProps {
  /** What is chosen in the sheet, before Apply. */
  value: DateValue | null;
  setValue: (value: DateValue | null) => void;
}

export interface DatePickerProps {
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  onChange?: (value: DateValue | null) => void;
  minValue?: DateValue;
  maxValue?: DateValue;
  /** Decides the calendar and type that are reported when nothing is chosen yet. */
  placeholderValue?: DateValue;
  isDateUnavailable?: (date: DateValue) => boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  /** Default is `day`, or `minute` when the value carries a time. */
  granularity?: Granularity;
  hourCycle?: 12 | 24;
  /** Takes the tapped day at once and closes, without Apply. Ignored when a time is picked too. */
  shouldCloseOnSelect?: boolean;
  showMilliseconds?: boolean;
  millisecondStep?: number;
  /** The time a new date starts with. Default is now. */
  defaultTimeValue?: TimeValue;
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  accessibilityLabel?: string;
  size?: DatePickerSize;
  appearance?: DatePickerAppearance;
  /** Shorthand for `isInvalid`. */
  invalid?: boolean;
  calendar?: CalendarSystem;
  locale?: string;
  firstDayOfWeek?: FirstDay;
  /** Shown above the calendar. A function gets the sheet's value and its setter. */
  presets?: ReactNode | ((props: DatePickerPresetRenderProps) => ReactNode);
  footer?: ReactNode;
  labels?: Partial<PickerLabels>;
  onOpenChange?: (open: boolean) => void;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const GREGORIAN = new GregorianCalendar();

export function DatePicker({
  value, defaultValue = null, onChange, minValue, maxValue, placeholderValue, isDateUnavailable, isDisabled, isReadOnly, isRequired, isInvalid,
  granularity: ownGranularity, hourCycle, shouldCloseOnSelect = false, showMilliseconds, millisecondStep, defaultTimeValue, label, description, errorMessage,
  accessibilityLabel, size = "md", appearance = "soft", invalid, calendar, locale, firstDayOfWeek, presets, footer, labels: ownLabels, onOpenChange, style, ref,
}: DatePickerProps) {
  const theme = useTheme();
  const at = useDateLocale(locale, calendar);
  const labels = { ...PICKER_LABELS, ...ownLabels };
  const calendarLabels = { ...CALENDAR_LABELS, ...ownLabels?.calendar };
  const segmentLabels = { ...SEGMENT_LABELS, ...ownLabels?.segments };
  const [current, setCurrent] = useControllableState<DateValue | null>({ value, defaultValue, onChange });
  const field = useFieldControl({ accessibilityLabel, invalid: invalid ?? isInvalid, required: isRequired, disabled: isDisabled, readOnly: isReadOnly });

  const template = current ?? defaultValue ?? placeholderValue;
  const granularity = ownGranularity ?? (hasTime(template) ? "minute" : "day");
  const timed = granularity !== "day";
  const cycle = hourCycle ?? hourCycleOf(at.locale);

  const [open, setOpenState] = useState(false);
  const [step, setStep] = useState<"date" | "time">("date");
  const [day, setDay] = useState<DateValue | null>(null);
  const [time, setTime] = useState<Time | null>(null);
  const [timeBefore, setTimeBefore] = useState<Time | null>(null);
  const [view, setView] = useState<CalendarView>("days");
  const api = useRef<CalendarHandle | null>(null);
  const trigger = useRef<ViewRef>(null);

  const setOpen = (next: boolean) => {
    if (next) {
      setDay(current);
      setTime(timed ? timeOf(current) ?? timeOf(defaultTimeValue) ?? nowAsTime(granularity) : null);
      setStep("date");
      setView("days");
    }
    setOpenState(next);
    onOpenChange?.(next);
  };
  const shaped = (picked: DateValue, at_: Time | null) =>
    shapeValue(dayOf(picked, at.calendar), timed ? at_ : timeOf(current), current ?? placeholderValue, template?.calendar ?? GREGORIAN);
  const commit = (picked: DateValue | null) => {
    setCurrent(picked ? shaped(picked, time) : null);
    setOpen(false);
  };

  const tokens = useMemo(() => fieldTokens(at.locale, at.calendar, granularity, cycle), [at, granularity, cycle]);
  const segments = buildSegments(tokens, current ? partsOfDate(current, at.calendar) : {}, at.locale, at.calendar, cycle, segmentLabels);
  const spoken = current
    ? [spokenDate(dayOf(current, at.calendar), at.locale), timed && hasTime(current) ? timeText(current, granularity, cycle, at.locale) : null].filter(Boolean).join(", ")
    : labels.empty;
  const draft = day ? shaped(day, time) : null;
  const shownPresets = typeof presets === "function"
    ? presets({ value: draft, setValue: (next) => { setDay(next); if (next && timed && hasTime(next)) setTime(timeOf(next)); } })
    : presets;

  const actions = step === "time" ? (
    <PickerActions cancelLabel={labels.cancel} applyLabel={labels.setTime} onCancel={() => { setTime(timeBefore); setStep("date"); }} onApply={() => setStep("date")} />
  ) : view === "months" ? (
    <PickerActions cancelLabel={calendarLabels.cancel} applyLabel={calendarLabels.changeMonth} onCancel={() => api.current?.cancelDraft()} onApply={() => api.current?.applyMonthDraft()} />
  ) : view === "years" ? (
    <PickerActions cancelLabel={calendarLabels.cancel} applyLabel={calendarLabels.changeYear} onCancel={() => api.current?.cancelDraft()} onApply={() => api.current?.applyYearDraft()} />
  ) : (
    <PickerActions cancelLabel={labels.cancel} applyLabel={labels.apply} applyDisabled={!day} onCancel={() => setOpen(false)} onApply={() => commit(day)} />
  );

  return (
    <LocaleView at={at} style={style}>
      <FieldShell label={label} description={description} errorMessage={errorMessage} invalid={field.invalid} required={field.required} disabled={field.disabled}>
        <PickerTrigger
          ref={(node) => { trigger.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }}
          name={field.accessibilityProps.accessibilityLabel ?? (readableText(label) || undefined)}
          hint={field.accessibilityProps.accessibilityHint}
          spoken={spoken}
          open={open}
          disabled={field.disabled}
          readOnly={field.readOnly}
          invalid={field.invalid}
          size={size}
          appearance={appearance}
          onPress={() => setOpen(true)}
        >
          <StaticSegments segments={segments} text={theme.type(FIELD_SIZES[size].text)} disabled={field.disabled} />
        </PickerTrigger>
      </FieldShell>
      <PickerSheet open={open} onDismiss={() => setOpen(false)} title={step === "time" ? labels.timeTitle : label ?? labels.title} at={at} triggerRef={trigger} footer={actions}>
        {step === "time" && time ? (
          <TimePickerEditor
            value={time}
            onChange={(next) => setTime(timeOf(next))}
            hourCycle={cycle}
            granularity={granularity}
            showMilliseconds={showMilliseconds}
            millisecondStep={millisecondStep}
            labels={ownLabels?.wheels}
          />
        ) : (
          <>
            {shownPresets}
            <Calendar
              defaultFocusedValue={placeholderValue}
              value={day}
              onChange={(next) => { if (shouldCloseOnSelect && !timed) commit(next); else setDay(next); }}
              minValue={minValue}
              maxValue={maxValue}
              isDateUnavailable={isDateUnavailable}
              size={size}
              invalid={field.invalid}
              calendar={calendar}
              firstDayOfWeek={firstDayOfWeek}
              labels={ownLabels?.calendar}
              accessibilityLabel={field.accessibilityProps.accessibilityLabel ?? (readableText(label) || labels.title)}
              apiRef={api}
              onViewChange={setView}
              hideInternalActions
            />
            {timed && time && view === "days" ? (
              <TimeRow label={labels.time} value={timeText(time, granularity, cycle, at.locale)} onPress={() => { setTimeBefore(time); setStep("time"); }} />
            ) : null}
            {footer}
          </>
        )}
      </PickerSheet>
    </LocaleView>
  );
}
