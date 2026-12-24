import type { Ref } from "react";
import { I18nManager, Platform, Text as RNText, type TextProps as RNTextProps } from "react-native";
import { useContentStyle, useDirection, useTheme, type FontWeight, type Theme } from "@virtari-packages/native-core";
import { Slot } from "@virtari-packages/native-primitives";
import type { TextRef } from "@virtari-packages/native-utils";
import { HEADING_STEPS, textAlign, toneColor, type Leading, type TextAlign, type TextStep, type Tone } from "./Text.tokens";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = TextStep;
export type HeadingTracking = keyof Theme["tracking"];

/* Phones start one step below the web, so a level 1 title fits a 375 point screen. */
const LEVEL_TO_SIZE: Record<HeadingLevel, HeadingSize> = { 1: "7", 2: "6", 3: "5", 4: "4", 5: "3", 6: "2" };

export interface HeadingProps extends Omit<RNTextProps, "ref"> {
  /** Announced heading level. Do not skip levels on a screen. */
  level?: HeadingLevel;
  /** Visual size. Follows `level` unless set. */
  size?: HeadingSize;
  weight?: FontWeight;
  tone?: Tone;
  align?: TextAlign;
  leading?: Leading;
  tracking?: HeadingTracking;
  truncate?: boolean;
  asChild?: boolean;
  ref?: Ref<TextRef>;
}

export function Heading({ level = 2, size, weight = "semibold", tone = "default", align, leading, tracking, truncate = false, asChild = false, style, ref, ...props }: HeadingProps) {
  const theme = useTheme();
  const direction = useDirection();
  const inherited = useContentStyle().color;
  const step = HEADING_STEPS[size ?? LEVEL_TO_SIZE[level]];
  const Comp = asChild ? Slot : RNText;
  // Negative tracking breaks joined scripts, so it is dropped in right-to-left text.
  const spacing = direction === "rtl" ? 0 : theme.tracking[tracking ?? step.tracking] * theme.fontSize[step.size];
  return (
    <Comp
      ref={ref as never}
      accessibilityRole="header"
      {...(Platform.OS === "web" ? { "aria-level": level } : null)}
      numberOfLines={truncate ? 1 : undefined}
      {...props}
      style={[
        theme.type(step.size, weight, leading ?? (direction === "rtl" ? Math.max(1.35, step.leading) : step.leading)),
        { color: toneColor(theme, tone, inherited), letterSpacing: spacing, textAlign: textAlign(align, direction, Platform.OS, I18nManager.isRTL) },
        style,
      ]}
    />
  );
}
