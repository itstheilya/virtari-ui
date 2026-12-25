import { useCallback, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import IconClock from "@tabler/icons-react-native/IconClock";
import { Time } from "@internationalized/date";
import { BaseText, ControlGlass, GlassInk, directionProps, readableText, useFieldControl, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, useFieldGlass } from "@virtari-packages/native-primitives";
import { useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { FIELD_SIZES, dateFieldFrame, dateFieldGlass, type DatePickerAppearance, type DatePickerSize } from "./DatePicker.tokens";
import { PickerActions, PickerSheet } from "./PickerSheet";
import { FieldShell, SegmentedInput } from "./Segments";
import { ScrollWheel, wheelHeight } from "./Wheel";
import { nowAsTime, timeOf, type Granularity, type TimeValue } from "./date-utils";
import { LocaleView, dayPeriods, formatNumber, hourCycleOf, isRtlLocale, useDateLocale } from "./i18n";
import { TIME_FIELD_LABELS, WHEEL_LABELS, type TimeFieldLabels, type WheelLabels } from "./labels";
import { SEGMENT_LABELS, buildSegments, editParts, partsOfTime, timeFromParts, timeTokens, type Parts } from "./segments";

export interface TimeFieldProps {
  value?: TimeValue | null;
  defaultValue?: TimeValue | null;
  onChange?: (value: TimeValue | null) => void;
  /** A time outside the limits marks the field invalid. */
  minValue?: TimeValue;
  maxValue?: TimeValue;
  /** Decides the type that is reported when the field starts empty. */
  placeholderValue?: TimeValue;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  granularity?: "hour" | "minute" | "second";
  hourCycle?: 12 | 24;
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  accessibilityLabel?: string;
  size?: DatePickerSize;
  appearance?: DatePickerAppearance;
  /** Shorthand for `isInvalid`. */
  invalid?: boolean;
  locale?: string;
  /** Shows the clock button that opens the wheels. Default true. */
  showPicker?: boolean;
  showMilliseconds?: boolean;
  millisecondStep?: number;
  /** What the wheels start on when the field is empty. Default is now. */
  defaultTimeValue?: TimeValue;
  /** Replaces opening the wheels, for a parent that shows its own. */
  onTriggerPress?: () => void;
  labels?: Partial<TimeFieldLabels>;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const seconds = (value: TimeValue) => value.hour * 3600 + value.minute * 60 + value.second;

export function TimeField({
  value, defaultValue = null, onChange, minValue, maxValue, placeholderValue, isDisabled, isReadOnly, isRequired, isInvalid, granularity = "minute",
  hourCycle, label, description, errorMessage, accessibilityLabel, size = "md", appearance = "soft", invalid, locale, showPicker = true,
  showMilliseconds = false, millisecondStep = 10, defaultTimeValue, onTriggerPress, labels: ownLabels, style, ref,
}: TimeFieldProps) {
  const theme = useTheme();
  const at = useDateLocale(locale);
  const labels = { ...TIME_FIELD_LABELS, ...ownLabels };
  const segmentLabels = { ...SEGMENT_LABELS, ...ownLabels?.segments };
  const cycle = hourCycle ?? hourCycleOf(at.locale);
  const [current, setCurrent] = useControllableState<TimeValue | null>({ value, defaultValue, onChange });
  const [draft, setDraft] = useState<Parts>({});
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<TimeValue | null>(null);
  const trigger = useRef<ViewRef>(null);

  const outOfRange = !!current && ((!!minValue && seconds(current) < seconds(minValue)) || (!!maxValue && seconds(current) > seconds(maxValue)));
  const field = useFieldControl({ accessibilityLabel, invalid: invalid ?? isInvalid ?? (outOfRange || undefined), required: isRequired, disabled: isDisabled, readOnly: isReadOnly });
  const glass = dateFieldGlass(useFieldGlass(field.disabled), appearance);
  const name = field.accessibilityProps.accessibilityLabel ?? (readableText(label) || undefined);

  const parts = current ? partsOfTime(current) : draft;
  const tokens = useMemo(() => timeTokens(granularity, cycle, at.locale), [granularity, cycle, at.locale]);
  const segments = buildSegments(tokens, parts, at.locale, null, cycle, segmentLabels);
  const template = current ?? placeholderValue;
  const text = [theme.type(FIELD_SIZES[size].text), { color: theme.color.text }];
  const canOpen = showPicker && !field.disabled && !field.readOnly;

  const openPicker = () => {
    if (onTriggerPress) { onTriggerPress(); return; }
    setPending(current ?? defaultTimeValue ?? nowAsTime(granularity));
    setOpen(true);
  };

  return (
    <LocaleView at={at} style={style}>
      <FieldShell label={label} description={description} errorMessage={errorMessage} invalid={field.invalid} required={field.required} disabled={field.disabled}>
        <View
          ref={ref}
          style={[
            styles.frame,
            { minHeight: theme.size[size], paddingStart: theme.spacing.controlPaddingInline, paddingEnd: showPicker ? theme.space[1] : theme.spacing.controlPaddingInline, gap: theme.spacing.gapIcon },
            dateFieldFrame(theme, appearance, { focused, disabled: field.disabled, readOnly: field.readOnly, status: field.invalid ? "error" : undefined, radius: theme.radius.dateField, glass }),
          ]}
        >
          {glass ? <ControlGlass radius={Math.min(theme.radius.dateField, theme.size[size] / 2)} /> : null}
          <GlassInk on={glass}>
            <SegmentedInput
              segments={segments}
              labels={segmentLabels}
              name={name}
              hint={field.accessibilityProps.accessibilityHint}
              text={text}
              disabled={field.disabled}
              readOnly={field.readOnly}
              onFocusChange={setFocused}
              onSet={(type, entered) => {
                const next = editParts(parts, type, entered, cycle);
                const built = timeFromParts(next, granularity, template);
                setDraft(built ? {} : next);
                if (built) setCurrent(built);
                else if (current) setCurrent(null);
              }}
            />
          </GlassInk>
          <View style={styles.spring} />
          {showPicker ? (
            <Pressable
              ref={trigger}
              accessibilityRole="button"
              accessibilityLabel={name ? `${name}, ${labels.openPicker}` : labels.openPicker}
              disabled={!canOpen}
              scale="icon"
              radius={theme.radius.dateTrigger}
              onPress={openPicker}
              style={(state) => [styles.trigger, { width: theme.size[size] - theme.space[2], height: theme.size[size] - theme.space[2], backgroundColor: state.pressed || state.hovered ? theme.color.bgMuted : "transparent" }]}
            >
              <Icon icon={IconClock} size={FIELD_SIZES[size].icon} color={field.disabled ? "disabled" : "muted"} />
            </Pressable>
          ) : null}
        </View>
      </FieldShell>
      {showPicker && !onTriggerPress ? (
        <PickerSheet
          open={open}
          onDismiss={() => setOpen(false)}
          title={label ?? labels.title}
          at={at}
          triggerRef={trigger}
          footer={(
            <PickerActions
              cancelLabel={labels.cancel}
              applyLabel={labels.apply}
              onCancel={() => setOpen(false)}
              onApply={() => { if (pending) setCurrent(pending); setOpen(false); }}
            />
          )}
        >
          {pending ? (
            <TimePickerEditor
              value={pending}
              onChange={setPending}
              hourCycle={cycle}
              granularity={granularity}
              showMilliseconds={showMilliseconds}
              millisecondStep={millisecondStep}
              labels={ownLabels?.wheels}
            />
          ) : null}
        </PickerSheet>
      ) : null}
    </LocaleView>
  );
}

export interface TimePickerEditorProps {
  value: TimeValue;
  onChange: (value: TimeValue) => void;
  hourCycle?: 12 | 24;
  granularity: Granularity;
  showMilliseconds?: boolean;
  millisecondStep?: number;
  locale?: string;
  labels?: Partial<WheelLabels>;
}

const range = (count: number, from = 0, step = 1) => Array.from({ length: count }, (_, index) => from + index * step);
const TWELVE = [12, ...range(11, 1)];

/** The wheels by themselves: hour, minute, and whatever else the granularity asks for. */
export function TimePickerEditor({ value, onChange, hourCycle, granularity, showMilliseconds = false, millisecondStep = 10, locale, labels: ownLabels }: TimePickerEditorProps) {
  const theme = useTheme();
  const at = useDateLocale(locale);
  const labels = { ...WHEEL_LABELS, ...ownLabels };
  const cycle = hourCycle ?? hourCycleOf(at.locale);
  const time = timeOf(value) ?? new Time();
  const pm = time.hour >= 12;
  const set = (fields: { hour?: number; minute?: number; second?: number; millisecond?: number }) => onChange(value.set(fields) as TimeValue);

  const two = useCallback((entry: number) => formatNumber(entry, at.locale, 2), [at.locale]);
  const three = useCallback((entry: number) => formatNumber(entry, at.locale, 3), [at.locale]);
  const [am, after] = dayPeriods(at.locale);
  const periodText = useCallback((entry: number) => (entry === 1 ? after : am), [am, after]);
  const hours = useMemo(() => (cycle === 12 ? TWELVE : range(24)), [cycle]);
  const sixty = useMemo(() => range(60), []);
  const stepMs = Math.max(1, Math.round(millisecondStep));
  const thousand = useMemo(() => range(Math.ceil(1000 / stepMs), 0, stepMs), [stepMs]);
  const halves = useMemo(() => [0, 1], []);

  const mark = (text: string) => (
    <View aria-hidden importantForAccessibility="no" style={[styles.mark, { height: wheelHeight() }]}>
      <BaseText style={[theme.type("xl", "semibold"), { color: theme.color.textMuted }]}>{text}</BaseText>
    </View>
  );
  const period = cycle === 12 ? (
    <ScrollWheel key="period" label={labels.period} variant="period" values={halves} value={pm ? 1 : 0} formatValue={periodText} onChange={(next) => set({ hour: (time.hour % 12) + next * 12 })} />
  ) : null;

  return (
    <View {...directionProps("ltr")} style={[styles.wheels, LTR, { gap: theme.space[1] }]}>
      {isRtlLocale(at.locale) ? period : null}
      <ScrollWheel
        label={labels.hour}
        values={hours}
        value={cycle === 12 ? time.hour % 12 || 12 : time.hour}
        formatValue={two}
        onChange={(next) => set({ hour: cycle === 12 ? (next % 12) + (pm ? 12 : 0) : next })}
      />
      {granularity !== "hour" && granularity !== "day" ? (
        <>
          {mark(":")}
          <ScrollWheel label={labels.minute} values={sixty} value={time.minute} formatValue={two} onChange={(minute) => set({ minute })} />
        </>
      ) : null}
      {granularity === "second" ? (
        <>
          {mark(":")}
          <ScrollWheel label={labels.second} values={sixty} value={time.second} formatValue={two} onChange={(second) => set({ second })} />
        </>
      ) : null}
      {granularity === "second" && showMilliseconds ? (
        <>
          {mark(".")}
          <ScrollWheel label={labels.millisecond} values={thousand} value={Math.floor(time.millisecond / stepMs) * stepMs} formatValue={three} onChange={(millisecond) => set({ millisecond })} />
        </>
      ) : null}
      {isRtlLocale(at.locale) ? null : period}
    </View>
  );
}

// Hours stay left of minutes in every script.
const LTR = { direction: "ltr" } as const;

const styles = StyleSheet.create({
  frame: { flexDirection: "row", alignItems: "center" },
  spring: { flex: 1 },
  trigger: { alignItems: "center", justifyContent: "center" },
  wheels: { flexDirection: "row", alignItems: "flex-end", justifyContent: "center", alignSelf: "center" },
  mark: { alignItems: "center", justifyContent: "center" },
});
