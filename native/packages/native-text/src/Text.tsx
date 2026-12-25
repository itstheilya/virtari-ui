import type { Ref } from "react";
import { I18nManager, Platform, Text as RNText, type TextProps as RNTextProps } from "react-native";
import { useContentStyle, useDirection, useTheme, type FontWeight } from "@virtari-packages/native-core";
import { Slot } from "@virtari-packages/native-primitives";
import type { TextRef } from "@virtari-packages/native-utils";
import { Sections, type SectionProps } from "./sections";
import { TEXT_STEPS, textAlign, toneColor, type Leading, type TextAlign, type TextStep, type Tone } from "./Text.tokens";

export type TextSize = TextStep;
export type TextWeight = FontWeight;
export type TextTone = Tone;

export interface TextProps extends Omit<RNTextProps, "ref">, SectionProps {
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

export function Text({ size = "3", weight, tone = "default", align, leading, truncate = false, asChild = false, leftSection, rightSection, style, ref, ...props }: TextProps) {
  const theme = useTheme();
  const direction = useDirection();
  const inherited = useContentStyle().color;
  const step = TEXT_STEPS[size];
  const Comp = asChild ? Slot : RNText;
  const type = theme.type(step.size, weight ?? "normal", leading ?? step.leading);
  const color = toneColor(theme, tone, inherited);
  const text = (
    <Comp
      ref={ref as never}
      numberOfLines={truncate ? 1 : undefined}
      {...props}
      style={[
        type,
        { color, textAlign: textAlign(align, direction, Platform.OS, I18nManager.isRTL) },
        style,
      ]}
    />
  );
  if (leftSection == null && rightSection == null) return text;
  return <Sections size={step.size} lineHeight={type.lineHeight} color={color} align={align} leftSection={leftSection} rightSection={rightSection}>{text}</Sections>;
}
