import { memo } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { SvgXml } from "react-native-svg";
import { useTheme } from "@virtari-packages/native-core";
import { hasFlag, type CountryCode } from "./codes";
import { DRAWINGS } from "./drawings";
import { EMOJI_SCALE, FLAG_SIZES, flagOutline, flagRadius, type FlagSize } from "./Flag.tokens";

export interface FlagProps extends Omit<ViewProps, "style" | "children"> {
  /** ISO 3166-1 alpha-2 code in lowercase, or a region such as `gb-eng`. */
  code: CountryCode;
  size?: FlagSize;
  /** `true` is a small corner, `"full"` a circle, `false` a hard corner. */
  rounded?: boolean | "full";
  /** Says what the flag means. Without it the flag is hidden from screen readers. */
  title?: string;
  style?: StyleProp<ViewStyle>;
}

const drawings = new Map<string, string>(Object.entries(DRAWINGS));

/**
 * Draws these countries from your own SVG instead of the device's emoji. Call it once,
 * before the first render. The SVG needs a 4:3 `viewBox`.
 */
export function registerFlags(svgByCode: Partial<Record<CountryCode, string>>) {
  for (const [code, svg] of Object.entries(svgByCode)) if (svg) drawings.set(code, svg);
}

const REGION = 0x1f1e6 - 97, TAG = 0xe0000;

/** The flag emoji for a code, or null when there is none. */
export function flagEmoji(code: string): string | null {
  if (!hasFlag(code) || code.startsWith("es-")) return null;
  if (code.startsWith("gb-")) return String.fromCodePoint(0x1f3f4, ...[...code.replace("-", "")].map((c) => TAG + c.charCodeAt(0)), TAG + 0x7f);
  return String.fromCodePoint(...[...code.slice(-2)].map((c) => REGION + c.charCodeAt(0)));
}

export const Flag = memo(function Flag({ code, size = "md", rounded = true, title, style, ...props }: FlagProps) {
  const theme = useTheme();
  const width = typeof size === "number" ? size : FLAG_SIZES[size];
  const height = rounded === "full" ? width : Math.round(width * 0.75);
  const radius = rounded === "full" ? width / 2 : rounded ? flagRadius(theme) : 0;
  const drawing = drawings.get(code);
  // The art is always 4:3 and covers the box, so a circle shows its middle.
  const art = Math.max(width, (height * 4) / 3);
  const em = art * EMOJI_SCALE;
  return (
    <View
      {...props}
      accessible={title ? true : undefined}
      accessibilityRole={title ? "image" : undefined}
      accessibilityLabel={title}
      aria-hidden={title ? undefined : true}
      importantForAccessibility={title ? "yes" : "no-hide-descendants"}
      style={[{ width, height, borderRadius: radius, overflow: "hidden", flexShrink: 0, backgroundColor: theme.color.bgMuted }, style]}
    >
      <View style={[styles.art, { width: em * 2, height: em * 2, start: width / 2 - em, top: height / 2 - em }]}>
        {drawing
          ? <SvgXml xml={drawing} width={art} height={art * 0.75} />
          : <Text allowFontScaling={false} style={{ fontSize: em, lineHeight: em * 1.2 }}>{flagEmoji(code)}</Text>}
      </View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, borderWidth: 1, borderColor: flagOutline(theme) }]} />
    </View>
  );
});

const styles = StyleSheet.create({ art: { position: "absolute", alignItems: "center", justifyContent: "center" } });
