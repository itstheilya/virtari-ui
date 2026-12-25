import { createContext, useContext, useEffect, useMemo, useState, type ReactNode, type Ref } from "react";
import { Text, View, type TextProps, type ViewProps } from "react-native";
import { FieldContext, readableText, useField, useTheme, useCorner, CornerInside, type FieldState } from "@virtari-packages/native-core";
import type { TextRef, ViewRef } from "@virtari-packages/native-utils";
import { fieldsetTokens } from "./Fieldset.tokens";
import { useTextStart } from "./textStart";

interface FieldsetParts {
  invalid: boolean;
  disabled: boolean;
  name(words: string): void;
  describe(words: string): void;
}
const FieldsetContext = createContext<FieldsetParts | null>(null);

export interface FieldsetProps extends Omit<ViewProps, "ref"> {
  /** Marks every field inside as invalid. */
  invalid?: boolean;
  /** Disables every control inside. */
  disabled?: boolean;
  ref?: Ref<ViewRef>;
}

/** A named group of fields. The legend names it and the description is its hint. */
export function Fieldset({ invalid, disabled, style, children, ref, ...props }: FieldsetProps) {
  const theme = useTheme();
  const parent = useField();
  const [legend, setLegend] = useState("");
  const [description, setDescription] = useState("");
  const state = { invalid: invalid ?? parent?.invalid ?? false, disabled: disabled ?? parent?.disabled ?? false };
  const tokens = fieldsetTokens(theme, state);
  const radius = useCorner(tokens.radius);
  const parts = useMemo<FieldsetParts>(
    () => ({ invalid: state.invalid, disabled: state.disabled, name: setLegend, describe: setDescription }),
    [state.invalid, state.disabled],
  );
  const field = useMemo<FieldState>(() => ({ invalid: state.invalid, disabled: state.disabled }), [state.invalid, state.disabled]);
  return (
    <View
      role="group"
      aria-label={legend || undefined}
      accessibilityHint={description || undefined}
      aria-disabled={state.disabled || undefined}
      {...props}
      ref={ref}
      style={[{ padding: tokens.padding, gap: tokens.gap, borderWidth: 1, borderColor: tokens.border, borderRadius: radius }, style]}
    >
      <FieldsetContext.Provider value={parts}>
        <FieldContext.Provider value={field}><CornerInside outer={radius} gap={tokens.padding + 1}>{children}</CornerInside></FieldContext.Provider>
      </FieldsetContext.Provider>
    </View>
  );
}

export interface FieldsetLegendProps extends Omit<TextProps, "ref"> {
  /** Adds the required marker after the words. */
  required?: boolean;
  requiredIndicator?: ReactNode;
  ref?: Ref<TextRef>;
}

export function FieldsetLegend({ required = false, requiredIndicator = "*", style, children, ref, ...props }: FieldsetLegendProps) {
  const theme = useTheme();
  const group = useContext(FieldsetContext);
  const { legend } = fieldsetTokens(theme, { invalid: group?.invalid ?? false, disabled: group?.disabled ?? false });
  const textAlign = useTextStart();
  const words = readableText(children);
  useEffect(() => {
    group?.name(words);
    return () => group?.name("");
  }, [group, words]);
  return (
    <Text accessibilityLabel={words || undefined} {...props} ref={ref} style={[legend.type, { color: legend.color, textAlign }, style]}>
      {children}
      {required ? <Text aria-hidden importantForAccessibility="no" style={{ color: legend.marker }}>{" "}{requiredIndicator}</Text> : null}
    </Text>
  );
}

export interface FieldsetDescriptionProps extends Omit<TextProps, "ref"> {
  ref?: Ref<TextRef>;
}

/** Goes right after the legend. */
export function FieldsetDescription({ style, children, ref, ...props }: FieldsetDescriptionProps) {
  const theme = useTheme();
  const group = useContext(FieldsetContext);
  const { description } = fieldsetTokens(theme, { invalid: false, disabled: group?.disabled ?? false });
  const textAlign = useTextStart();
  const words = readableText(children);
  useEffect(() => {
    group?.describe(words);
    return () => group?.describe("");
  }, [group, words]);
  return <Text {...props} ref={ref} style={[description.type, { color: description.color, marginTop: description.lift, textAlign }, style]}>{children}</Text>;
}
