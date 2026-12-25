## native/packages/native-text/src/Text.tsx

```tsx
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

```

## native/packages/native-text/src/Heading.tsx

```tsx
import type { Ref } from "react";
import { I18nManager, Platform, Text as RNText, type TextProps as RNTextProps } from "react-native";
import { useContentStyle, useDirection, useTheme, type FontWeight, type Theme } from "@virtari-packages/native-core";
import { Slot } from "@virtari-packages/native-primitives";
import type { TextRef } from "@virtari-packages/native-utils";
import { Sections, type SectionProps } from "./sections";
import { HEADING_STEPS, textAlign, toneColor, type Leading, type TextAlign, type TextStep, type Tone } from "./Text.tokens";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = TextStep;
export type HeadingTracking = keyof Theme["tracking"];

/* Phones start one step below the web, so a level 1 title fits a 375 point screen. */
const LEVEL_TO_SIZE: Record<HeadingLevel, HeadingSize> = { 1: "7", 2: "6", 3: "5", 4: "4", 5: "3", 6: "2" };

export interface HeadingProps extends Omit<RNTextProps, "ref">, SectionProps {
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

export function Heading({ level = 2, size, weight = "semibold", tone = "default", align, leading, tracking, truncate = false, asChild = false, leftSection, rightSection, style, ref, ...props }: HeadingProps) {
  const theme = useTheme();
  const direction = useDirection();
  const inherited = useContentStyle().color;
  const step = HEADING_STEPS[size ?? LEVEL_TO_SIZE[level]];
  const Comp = asChild ? Slot : RNText;
  // Negative tracking breaks joined scripts, so it is dropped in right-to-left text.
  const spacing = direction === "rtl" ? 0 : theme.tracking[tracking ?? step.tracking] * theme.fontSize[step.size];
  const type = theme.type(step.size, weight, leading ?? (direction === "rtl" ? Math.max(1.35, step.leading) : step.leading));
  const color = toneColor(theme, tone, inherited);
  const text = (
    <Comp
      ref={ref as never}
      accessibilityRole="header"
      {...(Platform.OS === "web" ? { "aria-level": level } : null)}
      numberOfLines={truncate ? 1 : undefined}
      {...props}
      style={[
        type,
        { color, letterSpacing: spacing, textAlign: textAlign(align, direction, Platform.OS, I18nManager.isRTL) },
        style,
      ]}
    />
  );
  if (leftSection == null && rightSection == null) return text;
  return <Sections size={step.size} lineHeight={type.lineHeight} color={color} align={align} leftSection={leftSection} rightSection={rightSection}>{text}</Sections>;
}

```

## native/packages/native-text/src/Text.tokens.ts

```tsx
import type { Direction, TextSize, Theme } from "@virtari-packages/native-core";

export type TextStep = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
export type Tone = "default" | "muted" | "subtle" | "primary" | "success" | "warning" | "danger" | "info" | "accent" | "inherit";
export type TextAlign = "start" | "center" | "end" | "justify";
export type Leading = keyof Theme["leading"];

export const TEXT_STEPS: Record<TextStep, { size: TextSize; leading: number }> = {
  "1": { size: "xs", leading: 1.5 },
  "2": { size: "sm", leading: 1.5 },
  "3": { size: "base", leading: 1.5 },
  "4": { size: "lg", leading: 1.5 },
  "5": { size: "xl", leading: 1.375 },
  "6": { size: "2xl", leading: 1.375 },
  "7": { size: "3xl", leading: 1.25 },
  "8": { size: "4xl", leading: 1.25 },
  "9": { size: "5xl", leading: 1.25 },
};

export const HEADING_STEPS: Record<TextStep, { size: TextSize; leading: number; tracking: keyof Theme["tracking"] }> = {
  "1": { size: "sm", leading: 1.375, tracking: "normal" },
  "2": { size: "base", leading: 1.375, tracking: "normal" },
  "3": { size: "lg", leading: 1.375, tracking: "normal" },
  "4": { size: "xl", leading: 1.375, tracking: "tight" },
  "5": { size: "2xl", leading: 1.25, tracking: "tight" },
  "6": { size: "3xl", leading: 1.25, tracking: "tight" },
  "7": { size: "4xl", leading: 1.25, tracking: "tight" },
  "8": { size: "5xl", leading: 1.15, tracking: "tighter" },
  "9": { size: "6xl", leading: 1.1, tracking: "tighter" },
};

/** Status ink is step 11, which reads at 4.5:1. The solid step does not. */
export function toneColor({ color }: Theme, tone: Tone, inherited: string | undefined): string {
  switch (tone) {
    case "muted": return color.textMuted;
    case "subtle": return color.textSubtle;
    case "primary": return color.primaryText;
    case "success": return color.successText;
    case "warning": return color.warningText;
    case "danger": return color.dangerText;
    case "info": return color.infoText;
    case "accent": return color.accentText;
    case "inherit": return inherited ?? color.text;
    default: return color.text;
  }
}

/** React Native has no `start` and `end` for text, and it swaps left and right when the whole app is right-to-left. */
export function textAlign(align: TextAlign = "start", direction: Direction, platform: string, appIsRTL: boolean) {
  if (align === "center" || align === "justify") return align;
  const left = (align === "start") === (direction === "ltr");
  const swapped = platform !== "web" && appIsRTL;
  return left !== swapped ? "left" as const : "right" as const;
}

```

## native/packages/native-core/src/text.tsx

```tsx
import { Children, Fragment, createContext, isValidElement, useContext, type ReactNode, type Ref } from "react";
import { I18nManager, Platform, Text as RNText, type StyleProp, type TextProps, type TextStyle } from "react-native";
import type { TextRef } from "@virtari-packages/native-utils";
import type { TextSize } from "@virtari-packages/native-tokens";
import { useDirection, useTheme } from "./theme";

/**
 * React Native text does not inherit from views, so a component publishes the
 * style its label and icons take. `BaseText` and `Icon` read it.
 */
export interface ContentStyle {
  color?: string;
  text?: StyleProp<TextStyle>;
  iconSize?: number;
  /** The component sizes its icons to fit its text: `iconSize` wins over an `Icon`'s own size. */
  ownsIcons?: boolean;
}
/** The size of an icon beside text, by the size of that text. The same steps as `--vds-icon-beside-*` on the web. */
export const ICON_BESIDE: Record<TextSize, number> = { xs: 16, sm: 20, base: 22, lg: 24, xl: 28, "2xl": 32, "3xl": 36, "4xl": 44, "5xl": 56, "6xl": 68 };
export const ContentStyleContext = createContext<ContentStyle>({});
export const useContentStyle = () => useContext(ContentStyleContext);

export interface BaseTextProps extends TextProps {
  ref?: Ref<TextRef>;
}

/** Text in the theme's typeface that takes the surrounding component's color and size. */
export function BaseText({ style, ...props }: BaseTextProps) {
  const theme = useTheme();
  const { color, text } = useContentStyle();
  // Text picks its side from its own letters, so the layout's side is spelled out. A right-to-left app swaps the two by itself.
  const left = (useDirection() === "ltr") !== (Platform.OS !== "web" && I18nManager.isRTL);
  return <RNText {...props} style={[theme.type("base"), { color: color ?? theme.color.text, textAlign: left ? "left" : "right" }, text, style]} />;
}

/** Wraps loose strings and numbers in `BaseText` and leaves elements alone, so `<Button>Save</Button>` works. */
export function controlText(children: ReactNode, props?: Omit<BaseTextProps, "children">): ReactNode {
  const result: ReactNode[] = [];
  let text = "";
  const flush = () => {
    if (text.trim()) result.push(<BaseText key={`text-${result.length}`} {...props}>{text}</BaseText>);
    text = "";
  };
  Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") { text += child; return; }
    if (child == null || typeof child === "boolean") return;
    flush();
    result.push(isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? <Fragment key={child.key ?? `part-${result.length}`}>{controlText(child.props.children, props)}</Fragment>
      : isValidElement(child) && child.key == null ? <Fragment key={`part-${result.length}`}>{child}</Fragment> : child);
  });
  flush();
  return result;
}

/** The words inside children, for an accessibility label. */
export function readableText(children: ReactNode): string {
  let text = "";
  Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") text += child;
    else if (isValidElement<{ children?: ReactNode }>(child)) text += ` ${readableText(child.props.children)}`;
  });
  return text.replace(/\s+/g, " ").trim();
}

```