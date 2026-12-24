import { useMemo, type ReactNode, type Ref } from "react";
import { Platform, View, type GestureResponderEvent, type ViewProps } from "react-native";
import { useField, useTheme } from "@virtari-packages/native-core";
import {
  ChoiceCard, ChoiceChip, ChoiceGroupFrame, ChoiceRow, MARK_SIZES, choiceWords,
  type ChoiceCardContent, type ChoiceCardLayout, type ChoiceGroupFrameProps, type ChoicePressableProps,
} from "@virtari-packages/native-checkbox";
import { Pressable } from "@virtari-packages/native-primitives";
import { useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { RadioMark } from "./RadioMark";
import { RadioGroupContext, useRadioGroupContext, type RadioSize } from "./context";

export interface RadioValueProps {
  /** Empty or null means nothing is chosen yet. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
}

/** The single choice behind every kind of radio group. */
export function useRadioValue({ value, defaultValue = null, onValueChange, disabled, readOnly, error, size }: RadioValueProps & { error?: boolean; size?: RadioSize }) {
  const field = useField();
  const [current, setCurrent] = useControllableState<string | null>({ value, defaultValue, onChange: (next) => { if (next !== null) onValueChange?.(next); } });
  const off = disabled ?? field?.disabled ?? false;
  const locked = readOnly ?? field?.readOnly ?? false;
  const invalid = error ?? field?.invalid ?? false;
  return useMemo(() => ({
    value: current || null,
    select: (next: string) => { if (!locked) setCurrent(next); },
    disabled: off,
    readOnly: locked,
    error: invalid,
    size,
  }), [current, setCurrent, off, locked, invalid, size]);
}

/** Names a group from its own label or the field around it. */
export function useGroupName(label?: string) {
  const field = useField();
  return { accessibilityLabel: label ?? field?.label, accessibilityHint: field?.description };
}

export interface RadioGroupProps extends Omit<ChoiceGroupFrameProps, "role">, RadioValueProps {
  /** For every radio inside. */
  size?: RadioSize;
}

/** One choice out of a few. Holds the value and the group's label, help and error. */
export function RadioGroup({ value, defaultValue, onValueChange, disabled, readOnly, size = "md", error, label, accessibilityLabel, ...props }: RadioGroupProps) {
  const context = useRadioValue({ value, defaultValue, onValueChange, disabled, readOnly, error: error ? true : undefined, size });
  const name = useGroupName(accessibilityLabel);
  return (
    <RadioGroupContext.Provider value={context}>
      <ChoiceGroupFrame {...props} role="radiogroup" label={label} accessibilityLabel={label ? accessibilityLabel : name.accessibilityLabel} disabled={context.disabled} error={error} />
    </RadioGroupContext.Provider>
  );
}

export interface RadioGroupItemProps extends ChoicePressableProps {
  value: string;
  size?: RadioSize;
  error?: boolean;
}

export function useRadio(part: string, { value, size, error, disabled, onPress, accessibilityLabel, accessibilityHint, style: _style, ...props }: RadioGroupItemProps, words?: { name?: string; hint?: string }) {
  const group = useRadioGroupContext(part);
  const checked = group.value === value;
  const invalid = error ?? group.error ?? false;
  return {
    checked,
    size: size ?? group.size ?? "md",
    error: invalid,
    pressable: {
      accessibilityRole: "radio" as const,
      ...props,
      accessibilityLabel: accessibilityLabel ?? words?.name,
      accessibilityHint: accessibilityHint ?? words?.hint,
      "aria-checked": checked,
      ...(Platform.OS === "web" ? { "aria-invalid": invalid || undefined } : null),
      disabled: disabled ?? group.disabled,
      onPress: (event: GestureResponderEvent) => {
        onPress?.(event);
        if (!event?.defaultPrevented) group.select(value);
      },
    },
  };
}

/** The bare radio. It needs `accessibilityLabel`. */
export function RadioGroupItem(props: RadioGroupItemProps) {
  const theme = useTheme();
  const { checked, size, error, pressable } = useRadio("RadioGroupItem", props);
  const { box } = MARK_SIZES[size];
  return (
    <Pressable {...pressable} radius={box / 2} style={[{ width: box, height: box }, pressable.disabled ? { opacity: theme.opacity.disabled } : null, props.style]}>
      {({ pressed }) => <RadioMark checked={checked} size={size} error={error} pressed={pressed} />}
    </Pressable>
  );
}

export interface RadioFieldProps extends RadioGroupItemProps {
  label: ReactNode;
  description?: ReactNode;
}

/** A radio with its label and help text. Pressing any of it selects it. */
export function RadioField({ label, description, ...props }: RadioFieldProps) {
  const { checked, size, error, pressable } = useRadio("RadioField", props, choiceWords({ label, description }));
  return (
    <ChoiceRow {...pressable} style={props.style} label={label} description={description} size={size} error={error}
      mark={(pressed) => <RadioMark checked={checked} size={size} error={error} pressed={pressed} />} />
  );
}

export type RadioCardLayout = ChoiceCardLayout;
export interface RadioCardProps extends RadioGroupItemProps, ChoiceCardContent {
  /** Replaces the built-in text. Then give `accessibilityLabel` too. */
  children?: ReactNode;
}

/** A selectable card. It becomes an icon tile when `icon` is given. */
export function RadioCard({ label, description, trailing, badge, icon, layout, children, ...props }: RadioCardProps) {
  const { checked, size, error, pressable } = useRadio("RadioCard", props, choiceWords({ label: label ?? children, description, trailing, badge }));
  return (
    <ChoiceCard {...pressable} style={props.style} label={label} description={description} trailing={trailing} badge={badge} icon={icon} layout={layout}
      selected={checked} error={error} size={size} mark={(pressed) => <RadioMark checked={checked} size={size} error={error} pressed={pressed} />}>
      {children}
    </ChoiceCard>
  );
}

export type PillRadioSize = RadioSize;
export interface PillRadioProps extends Omit<ViewProps, "role" | "ref">, RadioValueProps {
  size?: PillRadioSize;
  error?: boolean;
  orientation?: "horizontal" | "vertical";
  ref?: Ref<ViewRef>;
}

/** A wrapping row of pills, one of which may be on. Name it with `accessibilityLabel`. */
export function PillRadio({ value, defaultValue, onValueChange, disabled, readOnly, size = "md", error, orientation = "horizontal", accessibilityLabel, style, ref, ...props }: PillRadioProps) {
  const theme = useTheme();
  const context = useRadioValue({ value, defaultValue, onValueChange, disabled, readOnly, error, size });
  return (
    <RadioGroupContext.Provider value={context}>
      <View {...useGroupName(accessibilityLabel)} {...props} ref={ref} role="radiogroup"
        style={[orientation === "horizontal" ? { flexDirection: "row", flexWrap: "wrap" } : { alignItems: "flex-start" }, { gap: theme.spacing.clusterGap }, style]} />
    </RadioGroupContext.Provider>
  );
}

export interface PillRadioItemProps extends Omit<RadioGroupItemProps, "size"> {
  children?: ReactNode;
}

export function PillRadioItem({ children, ...props }: PillRadioItemProps) {
  const { checked, size, error, pressable } = useRadio("PillRadioItem", props, choiceWords({ label: children }));
  return <ChoiceChip {...pressable} style={props.style} state={checked} size={size} error={error}>{children}</ChoiceChip>;
}
