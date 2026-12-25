import { useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { GregorianCalendar } from "@internationalized/date";
import { ControlGlass, GlassInk, readableText, useFieldControl, useTheme } from "@virtari-packages/native-core";
import { useFieldGlass } from "@virtari-packages/native-primitives";
import { useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { FIELD_SIZES, dateFieldFrame, dateFieldGlass, type DatePickerAppearance, type DatePickerSize } from "./DatePicker.tokens";
import { FieldShell, SegmentedInput } from "./Segments";
import { dayOf, hasTime, type CalendarSystem, type DateValue, type Granularity } from "./date-utils";
import { LocaleView, hourCycleOf, useDateLocale } from "./i18n";
import { SEGMENT_LABELS, buildSegments, dateFromParts, editParts, fieldTokens, partsOfDate, type Parts, type SegmentLabels } from "./segments";

export interface DateFieldProps {
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  /** Called with a date once every segment is filled, and with `null` when one is emptied again. */
  onChange?: (value: DateValue | null) => void;
  /** A date outside the limits marks the field invalid. */
  minValue?: DateValue;
  maxValue?: DateValue;
  /** Decides the calendar and type that are reported when the field starts empty. */
  placeholderValue?: DateValue;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  /** Default is `day`, or `minute` when the value carries a time. */
  granularity?: Granularity;
  hourCycle?: 12 | 24;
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
  labels?: Partial<SegmentLabels>;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const GREGORIAN = new GregorianCalendar();

export function DateField({
  value, defaultValue = null, onChange, minValue, maxValue, placeholderValue, isDisabled, isReadOnly, isRequired, isInvalid, granularity: ownGranularity,
  hourCycle, label, description, errorMessage, accessibilityLabel, size = "md", appearance = "soft", invalid, calendar, locale, labels: ownLabels, style, ref,
}: DateFieldProps) {
  const theme = useTheme();
  const at = useDateLocale(locale, calendar);
  const labels = { ...SEGMENT_LABELS, ...ownLabels };
  const [current, setCurrent] = useControllableState<DateValue | null>({ value, defaultValue, onChange });
  const [draft, setDraft] = useState<Parts>({});
  const [focused, setFocused] = useState(false);
  // 29 February is typed before its year: the day asked for is kept until the field is left.
  const wantedDay = useRef<number | null>(null);

  const template = current ?? defaultValue ?? placeholderValue;
  const granularity = ownGranularity ?? (hasTime(template) ? "minute" : "day");
  const cycle = hourCycle ?? hourCycleOf(at.locale);
  const outOfRange = !!current && ((!!minValue && dayOf(current, GREGORIAN).compare(dayOf(minValue, GREGORIAN)) < 0) || (!!maxValue && dayOf(current, GREGORIAN).compare(dayOf(maxValue, GREGORIAN)) > 0));
  const field = useFieldControl({ accessibilityLabel, invalid: invalid ?? isInvalid ?? (outOfRange || undefined), required: isRequired, disabled: isDisabled, readOnly: isReadOnly });
  const glass = dateFieldGlass(useFieldGlass(field.disabled), appearance);

  const parts = current ? partsOfDate(current, at.calendar) : draft;
  const tokens = useMemo(() => fieldTokens(at.locale, at.calendar, granularity, cycle), [at, granularity, cycle]);
  const segments = buildSegments(tokens, parts, at.locale, at.calendar, cycle, labels);

  return (
    <LocaleView at={at} style={style}>
      <FieldShell label={label} description={description} errorMessage={errorMessage} invalid={field.invalid} required={field.required} disabled={field.disabled}>
        <View
          ref={ref}
          style={[
            styles.frame,
            { minHeight: theme.size[size], paddingHorizontal: theme.spacing.controlPaddingInline },
            dateFieldFrame(theme, appearance, { focused, disabled: field.disabled, readOnly: field.readOnly, status: field.invalid ? "error" : undefined, radius: theme.radius.dateField, glass }),
          ]}
        >
          {glass ? <ControlGlass radius={Math.min(theme.radius.dateField, theme.size[size] / 2)} /> : null}
          <GlassInk on={glass}>
            <SegmentedInput
              segments={segments}
              labels={labels}
              name={field.accessibilityProps.accessibilityLabel ?? (readableText(label) || undefined)}
              hint={field.accessibilityProps.accessibilityHint}
              text={[theme.type(FIELD_SIZES[size].text), { color: theme.color.text }]}
              disabled={field.disabled}
              readOnly={field.readOnly}
              onFocusChange={(now) => { setFocused(now); if (!now) wantedDay.current = null; }}
              onSet={(type, entered) => {
                const next = editParts(parts, type, entered, cycle);
                if (type === "day") wantedDay.current = entered;
                else if ((type === "month" || type === "year") && wantedDay.current !== null && next.day !== undefined) next.day = wantedDay.current;
                const built = dateFromParts(next, at.calendar, granularity, template, template?.calendar ?? GREGORIAN);
                setDraft(built ? {} : next);
                if (built) setCurrent(built);
                else if (current) setCurrent(null);
              }}
            />
          </GlassInk>
        </View>
      </FieldShell>
    </LocaleView>
  );
}

const styles = StyleSheet.create({
  frame: { flexDirection: "row", alignItems: "center" },
});
