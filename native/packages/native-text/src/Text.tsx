import type { Ref } from "react";
import { I18nManager, Platform, Text as RNText, type TextProps as RNTextProps } from "react-native";
import { useContentStyle, useDirection, useTheme, type FontWeight } from "@virtari-packages/native-core";
import { Slot } from "@virtari-packages/native-primitives";
import type { TextRef } from "@virtari-packages/native-utils";
import { TEXT_STEPS, textAlign, toneColor, type Leading, type TextAlign, type TextStep, type Tone } from "./Text.tokens";

export type TextSize = TextStep;
export type TextWeight = FontWeight;
export type TextTone = Tone;

export interface TextProps extends Omit<RNTextProps, "ref"> {
  size?: TextSize;
  weight?: TextWeight;
  /** `inherit` takes the color of the control it sits in. */
  tone?: TextTone;
  align?: TextAlign;
  leading?: Leading;
  /** One line, ending in an ellipsis. */
  truncate?: boolean;
  asChild?: boolean;
  ref?: Ref<TextRef>;
}

export function Text({ size = "3", weight, tone = "default", align, leading, truncate = false, asChild = false, style, ref, ...props }: TextProps) {
  const theme = useTheme();
  const direction = useDirection();
  const inherited = useContentStyle().color;
  const step = TEXT_STEPS[size];
  const Comp = asChild ? Slot : RNText;
  return (
    <Comp
      ref={ref as never}
      numberOfLines={truncate ? 1 : undefined}
      {...props}
      style={[
        theme.type(step.size, weight ?? "normal", leading ?? step.leading),
        { color: toneColor(theme, tone, inherited), textAlign: textAlign(align, direction, Platform.OS, I18nManager.isRTL) },
        style,
      ]}
    />
  );
}
