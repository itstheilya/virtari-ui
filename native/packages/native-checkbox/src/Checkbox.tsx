import { useMemo, type ReactNode, type Ref } from "react";
import { Platform, View, type GestureResponderEvent, type ViewProps } from "react-native";
import { useFieldControl, useTheme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { CheckMark } from "./CheckMark";
import { MARK_SIZES, markRadius, type ChoiceSize } from "./Checkbox.tokens";
import { CheckboxGroupContext, useCheckboxGroupContext } from "./context";
import { ChoiceCard, ChoiceChip, ChoiceGroupFrame, ChoiceRow, choiceWords, type ChoiceCardContent, type ChoiceCardLayout, type ChoiceGroupFrameProps, type ChoicePressableProps } from "./parts";

export type CheckboxSize = ChoiceSize;
export type CheckedState = boolean | "indeterminate";

export interface CheckboxProps extends ChoicePressableProps {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  /** An indeterminate box becomes checked. */
  onCheckedChange?: (checked: boolean) => void;
  /** The box is 14, 18 or 22 points. The hit area is always finger sized. */
  size?: CheckboxSize;
  /** Danger colors. Comes from the group or field unless set. */
  error?: boolean;
  readOnly?: boolean;
  required?: boolean;
}

function useCheckbox({ checked, defaultChecked = false, onCheckedChange, error, disabled, readOnly, required, onPress, accessibilityLabel, accessibilityLabelledBy, accessibilityHint, size: _size, style: _style, ...props }: CheckboxProps, words?: { name?: string; hint?: string }) {
  const group = useCheckboxGroupContext();
  const [state, setState] = useControllableState<CheckedState>({ value: checked, defaultValue: defaultChecked, onChange: (next) => onCheckedChange?.(next === true) });
  const field = useFieldControl({
    accessibilityLabel: accessibilityLabel ?? words?.name,
    accessibilityLabelledBy,
    accessibilityHint: accessibilityHint ?? words?.hint,
    invalid: error ?? group?.error,
    disabled: disabled ?? group?.disabled,
    readOnly,
    required,
  });
  return {
    state,
    error: field.invalid,
    pressable: {
      accessibilityRole: "checkbox" as const,
      ...props,
      ...field.accessibilityProps,
      "aria-checked": state === "indeterminate" ? "mixed" as const : state,
      ...(Platform.OS === "web" ? { "aria-invalid": field.invalid || undefined, "aria-readonly": field.readOnly || undefined, "aria-required": field.required || undefined } : null),
      disabled: field.disabled,
      onPress: (event: GestureResponderEvent) => {
        onPress?.(event);
        if (!event?.defaultPrevented && !field.readOnly) setState((now) => now !== true);
      },
    },
  };
}

/** The bare box. It needs `accessibilityLabel`, or a `Field` around it. */
export function Checkbox(props: CheckboxProps) {
  const theme = useTheme();
  const { state, error, pressable } = useCheckbox(props);
  const size = props.size ?? "md";
  const { box } = MARK_SIZES[size];
  return (
    <Pressable {...pressable} radius={markRadius(theme, box)} style={[{ width: box, height: box }, pressable.disabled ? { opacity: theme.opacity.disabled } : null, props.style]}>
      {({ pressed }) => <CheckMark state={state} size={size} error={error} pressed={pressed} />}
    </Pressable>
  );
}

export interface CheckboxFieldProps extends CheckboxProps {
  label: ReactNode;
  description?: ReactNode;
}

/** A checkbox with its label and help text. Pressing any of it toggles the box. */
export function CheckboxField({ label, description, ...props }: CheckboxFieldProps) {
  const { state, error, pressable } = useCheckbox(props, choiceWords({ label, description }));
  const size = props.size ?? "md";
  return (
    <ChoiceRow {...pressable} style={props.style} label={label} description={description} size={size} error={error}
      mark={(pressed) => <CheckMark state={state} size={size} error={error} pressed={pressed} />} />
  );
}

export type CheckboxCardLayout = ChoiceCardLayout;
export interface CheckboxCardProps extends CheckboxProps, ChoiceCardContent {
  label: ReactNode;
}

/** A selectable card. It becomes an icon tile when `icon` is given. */
export function CheckboxCard({ label, description, trailing, badge, icon, layout, ...props }: CheckboxCardProps) {
  const { state, error, pressable } = useCheckbox(props, choiceWords({ label, description, trailing, badge }));
  const size = props.size ?? "md";
  return (
    <ChoiceCard {...pressable} style={props.style} label={label} description={description} trailing={trailing} badge={badge} icon={icon} layout={layout}
      selected={state !== false} error={error} size={size}
      mark={(pressed) => <CheckMark state={state} size={size} error={error} pressed={pressed} />} />
  );
}

export type CheckboxGroupProps = Omit<ChoiceGroupFrameProps, "role">;

/** Names a set of checkboxes and passes `disabled` and the error state to them. Each checkbox keeps its own value. */
export function CheckboxGroup({ disabled = false, error, ...props }: CheckboxGroupProps) {
  const invalid = Boolean(error);
  const context = useMemo(() => ({ disabled: disabled || undefined, error: invalid || undefined }), [disabled, invalid]);
  return (
    <CheckboxGroupContext.Provider value={context}>
      <ChoiceGroupFrame {...props} disabled={disabled} error={error} />
    </CheckboxGroupContext.Provider>
  );
}

export type PillCheckboxSize = ChoiceSize;
export interface PillCheckboxProps extends Omit<ViewProps, "role" | "ref"> {
  size?: PillCheckboxSize;
  error?: boolean;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  ref?: Ref<ViewRef>;
}

/** A wrapping row of pills, any number of which may be on. Name it with `accessibilityLabel`. */
export function PillCheckbox({ size = "md", error, disabled, orientation = "horizontal", style, ref, ...props }: PillCheckboxProps) {
  const theme = useTheme();
  const parent = useCheckboxGroupContext();
  const context = useMemo(() => ({ disabled: disabled ?? parent?.disabled, error: error ?? parent?.error, size }), [disabled, error, parent, size]);
  return (
    <CheckboxGroupContext.Provider value={context}>
      <View {...props} ref={ref} role="group" style={[orientation === "horizontal" ? { flexDirection: "row", flexWrap: "wrap" } : { alignItems: "flex-start" }, { gap: theme.spacing.clusterGap }, style]} />
    </CheckboxGroupContext.Provider>
  );
}

export interface PillCheckboxItemProps extends Omit<CheckboxProps, "size"> {
  children?: ReactNode;
}

export function PillCheckboxItem({ children, ...props }: PillCheckboxItemProps) {
  const size = useCheckboxGroupContext()?.size ?? "md";
  const { state, error, pressable } = useCheckbox(props, choiceWords({ label: children }));
  return <ChoiceChip {...pressable} style={props.style} state={state} size={size} error={error}>{children}</ChoiceChip>;
}
