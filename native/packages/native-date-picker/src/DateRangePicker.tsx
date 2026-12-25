import { useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { GregorianCalendar, type Time } from "@internationalized/date";
import { BaseText, readableText, useFieldControl, useTheme } from "@virtari-packages/native-core";
import { useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { CALENDAR_LABELS, RangeCalendar, type CalendarHandle, type CalendarView } from "./Calendar";
import { FIELD_SIZES, type DatePickerAppearance, type DatePickerSize } from "./DatePicker.tokens";
import { PickerActions, PickerSheet } from "./PickerSheet";
import { FieldShell, StaticSegments } from "./Segments";
import { TimePickerEditor } from "./TimeField";
import { dayOf, hasTime, nowAsTime, shapeValue, timeOf, type CalendarSystem, type DateRange, type DateValue, type Granularity, type TimeValue } from "./date-utils";
import { LocaleView, hourCycleOf, spokenDate, useDateLocale, type FirstDay } from "./i18n";
import { PICKER_LABELS, type PickerLabels } from "./labels";
import { PickerTrigger, TimeRow } from "./picker-parts";
import { SEGMENT_LABELS, buildSegments, fieldTokens, partsOfDate, timeText } from "./segments";

export interface DateRangePickerPresetRenderProps {
  /** The range chosen in the sheet, before Apply. */
  value: DateRange | null;
  setValue: (value: DateRange | null) => void;
}

export interface DateRangePickerProps {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange | null) => void;
  minValue?: DateValue;
  maxValue?: DateValue;
  /** Decides the calendar and type that are reported when nothing is chosen yet. */
  placeholderValue?: DateValue;
  isDateUnavailable?: (date: DateValue) => boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  granularity?: Granularity;
  hourCycle?: 12 | 24;
  /** Takes the range at once when its second day is tapped, without Apply. Ignored when times are picked too. */
  shouldCloseOnSelect?: boolean;
  showMilliseconds?: boolean;
  millisecondStep?: number;
  /** The time both ends of a new range start with. Default is now. */
  defaultTimeValue?: TimeValue;
  allowsNonContiguousRanges?: boolean;
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  accessibilityLabel?: string;
  size?: DatePickerSize;
  appearance?: DatePickerAppearance;
  invalid?: boolean;
  calendar?: CalendarSystem;
  locale?: string;
  firstDayOfWeek?: FirstDay;
  presets?: ReactNode | ((props: DateRangePickerPresetRenderProps) => ReactNode);
  footer?: ReactNode;
  labels?: Partial<PickerLabels>;
  onOpenChange?: (open: boolean) => void;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const GREGORIAN = new GregorianCalendar();
type Step = "date" | "start-time" | "end-time";

export function DateRangePicker({
  value, defaultValue = null, onChange, minValue, maxValue, placeholderValue, isDateUnavailable, isDisabled, isReadOnly, isRequired, isInvalid,
  granularity: ownGranularity, hourCycle, shouldCloseOnSelect = false, showMilliseconds, millisecondStep, defaultTimeValue, allowsNonContiguousRanges,
  label, description, errorMessage, accessibilityLabel, size = "md", appearance = "soft", invalid, calendar, locale, firstDayOfWeek, presets, footer,
  labels: ownLabels, onOpenChange, style, ref,
}: DateRangePickerProps) {
  const theme = useTheme();
  const at = useDateLocale(locale, calendar);
  const labels = { ...PICKER_LABELS, ...ownLabels };
  const calendarLabels = { ...CALENDAR_LABELS, ...ownLabels?.calendar };
  const segmentLabels = { ...SEGMENT_LABELS, ...ownLabels?.segments };
  const [current, setCurrent] = useControllableState<DateRange | null>({ value, defaultValue, onChange });
  const field = useFieldControl({ accessibilityLabel, invalid: invalid ?? isInvalid, required: isRequired, disabled: isDisabled, readOnly: isReadOnly });

  const template = current?.start ?? defaultValue?.start ?? placeholderValue;
  const granularity = ownGranularity ?? (hasTime(template) ? "minute" : "day");
  const timed = granularity !== "day";
  const cycle = hourCycle ?? hourCycleOf(at.locale);

  const [open, setOpenState] = useState(false);
  const [step, setStep] = useState<Step>("date");
  const [days, setDays] = useState<DateRange | null>(null);
  const [times, setTimes] = useState<{ start: Time; end: Time } | null>(null);
  const [timesBefore, setTimesBefore] = useState<{ start: Time; end: Time } | null>(null);
  const [view, setView] = useState<CalendarView>("days");
  const api = useRef<CalendarHandle | null>(null);
  const trigger = useRef<ViewRef>(null);

  const setOpen = (next: boolean) => {
    if (next) {
      const seed = timeOf(defaultTimeValue) ?? nowAsTime(granularity);
      setDays(current);
      setTimes(timed ? { start: timeOf(current?.start) ?? seed, end: timeOf(current?.end) ?? seed } : null);
      setStep("date");
      setView("days");
    }
    setOpenState(next);
    onOpenChange?.(next);
  };
  const shaped = (picked: DateRange): DateRange => ({
    start: shapeValue(dayOf(picked.start, at.calendar), timed ? times?.start ?? null : timeOf(current?.start), current?.start ?? placeholderValue, template?.calendar ?? GREGORIAN),
    end: shapeValue(dayOf(picked.end, at.calendar), timed ? times?.end ?? null : timeOf(current?.end), current?.end ?? placeholderValue, template?.calendar ?? GREGORIAN),
  });
  const commit = (picked: DateRange | null) => {
    setCurrent(picked ? shaped(picked) : null);
    setOpen(false);
  };

  const tokens = useMemo(() => fieldTokens(at.locale, at.calendar, granularity, cycle), [at, granularity, cycle]);
  const row = (end: DateValue | undefined) => buildSegments(tokens, end ? partsOfDate(end, at.calendar) : {}, at.locale, at.calendar, cycle, segmentLabels);
  const say = (end: DateValue) => [spokenDate(dayOf(end, at.calendar), at.locale), timed && hasTime(end) ? timeText(end, granularity, cycle, at.locale) : null].filter(Boolean).join(", ");
  const spoken = current ? `${say(current.start)} ${labels.to} ${say(current.end)}` : labels.empty;
  const text = theme.type(FIELD_SIZES[size].text);
  const shownPresets = typeof presets === "function"
    ? presets({
        value: days ? shaped(days) : null,
        setValue: (next) => {
          setDays(next);
          if (next && timed && hasTime(next.start) && hasTime(next.end)) setTimes({ start: timeOf(next.start)!, end: timeOf(next.end)! });
        },
      })
    : presets;

  const editing = step === "start-time" ? "start" : "end";
  const actions = step !== "date" ? (
    <PickerActions cancelLabel={labels.cancel} applyLabel={labels.setTime} onCancel={() => { setTimes(timesBefore); setStep("date"); }} onApply={() => setStep("date")} />
  ) : view === "months" ? (
    <PickerActions cancelLabel={calendarLabels.cancel} applyLabel={calendarLabels.changeMonth} onCancel={() => api.current?.cancelDraft()} onApply={() => api.current?.applyMonthDraft()} />
  ) : view === "years" ? (
    <PickerActions cancelLabel={calendarLabels.cancel} applyLabel={calendarLabels.changeYear} onCancel={() => api.current?.cancelDraft()} onApply={() => api.current?.applyYearDraft()} />
  ) : (
    <PickerActions cancelLabel={labels.cancel} applyLabel={labels.apply} applyDisabled={!days} onCancel={() => setOpen(false)} onApply={() => commit(days)} />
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
          <StaticSegments segments={row(current?.start)} text={text} disabled={field.disabled} />
          <BaseText aria-hidden importantForAccessibility="no" style={[text, { color: field.disabled ? theme.color.textDisabled : theme.color.textMuted, marginHorizontal: theme.space[1.5] }]}>–</BaseText>
          <StaticSegments segments={row(current?.end)} text={text} disabled={field.disabled} />
        </PickerTrigger>
      </FieldShell>
      <PickerSheet
        open={open}
        onDismiss={() => setOpen(false)}
        title={step === "start-time" ? labels.startTime : step === "end-time" ? labels.endTime : label ?? labels.title}
        at={at}
        triggerRef={trigger}
        footer={actions}
      >
        {step !== "date" && times ? (
          <TimePickerEditor
            value={times[editing]}
            onChange={(next) => setTimes({ ...times, [editing]: timeOf(next)! })}
            hourCycle={cycle}
            granularity={granularity}
            showMilliseconds={showMilliseconds}
            millisecondStep={millisecondStep}
            labels={ownLabels?.wheels}
          />
        ) : (
          <>
            {shownPresets}
            <RangeCalendar
              defaultFocusedValue={placeholderValue}
              value={days}
              onChange={(next) => { if (shouldCloseOnSelect && !timed) commit(next); else setDays(next); }}
              minValue={minValue}
              maxValue={maxValue}
              isDateUnavailable={isDateUnavailable}
              allowsNonContiguousRanges={allowsNonContiguousRanges}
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
            {timed && times && view === "days" ? (
              <>
                <TimeRow label={labels.startTime} value={timeText(times.start, granularity, cycle, at.locale)} onPress={() => { setTimesBefore(times); setStep("start-time"); }} />
                <TimeRow label={labels.endTime} value={timeText(times.end, granularity, cycle, at.locale)} onPress={() => { setTimesBefore(times); setStep("end-time"); }} />
              </>
            ) : null}
            {footer}
          </>
        )}
      </PickerSheet>
    </LocaleView>
  );
}
