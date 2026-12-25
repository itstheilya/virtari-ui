import type { ReactNode, Ref } from "react";
import { View, useWindowDimensions, type DimensionValue, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { ThemeScope, useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { GUTTER, SECTION_GAP, SECTION_PADDING, contentWidth, type LayoutWidth } from "./Layout.tokens";
import { WidthGuess } from "./Tracks";
import { withText } from "./children";

export type SectionPadding = keyof typeof SECTION_PADDING;
export type SectionGutter = keyof typeof GUTTER;
export type SectionWidth = LayoutWidth;
export type SectionBackground = "none" | "subtle" | "muted" | "emphasis";
export type SectionAlign = "start" | "center" | "end";
export type SectionGap = keyof typeof SECTION_GAP;

export interface SectionProps extends Omit<ViewProps, "ref"> {
  /** Space above and below. */
  padding?: SectionPadding;
  /** Space at the sides. */
  gutter?: SectionGutter;
  /** Widest the content gets while `contained`. */
  width?: SectionWidth;
  /** Any widest size, such as `720` or `"80%"`. Wins over `width`. */
  maxInlineSize?: DimensionValue;
  /** Set to false for content that runs edge to edge. */
  contained?: boolean;
  /** `emphasis` flips everything inside to the opposite color scheme. */
  background?: SectionBackground;
  /** Where the content sits when the band is wider than it. */
  align?: SectionAlign;
  /** Space between direct children. */
  gap?: SectionGap;
  /** At least as tall as the window. */
  fullHeight?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function Section({
  padding = "lg", gutter = "md", width = "xl", maxInlineSize, contained = true, background = "none", align = "center", gap = "lg",
  fullHeight = false, style, children, ...props
}: SectionProps) {
  const theme = useTheme();
  const window = useWindowDimensions();
  const fill = { none: undefined, subtle: theme.color.bgSubtle, muted: theme.color.bgMuted, emphasis: theme.color.bgEmphasis }[background];
  const widest = contained ? maxInlineSize ?? contentWidth(theme, width) : undefined;
  const inner = (
    <View
      style={{
        width: "100%",
        maxWidth: widest,
        marginStart: align === "start" ? 0 : "auto",
        marginEnd: align === "end" ? 0 : "auto",
        flexGrow: fullHeight ? 1 : undefined,
        paddingHorizontal: theme.layout[GUTTER[gutter]],
        gap: theme.space[SECTION_GAP[gap]],
      }}
    >
      <WidthGuess max={widest} inset={theme.layout[GUTTER[gutter]]}>{withText(children)}</WidthGuess>
    </View>
  );
  return (
    <View
      {...props}
      style={[
        { width: "100%", paddingVertical: theme.layout[SECTION_PADDING[padding]], backgroundColor: fill, minHeight: fullHeight ? window.height : undefined },
        style,
      ]}
    >
      {background === "emphasis"
        ? <ThemeScope scheme={theme.isDark ? "light" : "dark"} style={fullHeight ? { flexGrow: 1 } : undefined}>{inner}</ThemeScope>
        : inner}
    </View>
  );
}
