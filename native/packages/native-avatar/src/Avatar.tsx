import { useState, type Ref } from "react";
import { StyleSheet, View, useWindowDimensions, type ImageSourcePropType, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { BaseText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { fadeTo, type ViewRef } from "@virtari-packages/native-utils";
import { AVATAR_GROWTH, AVATAR_SIZES, avatarPaint, avatarSlot, type AvatarColor, type AvatarSize } from "./Avatar.tokens";

export interface AvatarProps extends Omit<ViewProps, "ref" | "children"> {
  /** An address, or a bundled picture from `require()`. */
  src?: string | ImageSourcePropType;
  /** Who it is. Pass "" when the name stands next to it, and a reader skips the avatar. */
  alt?: string;
  /** Initials, shown until the picture has loaded and when it fails. */
  fallback: string;
  size?: AvatarSize;
  /** Color behind the initials. `auto` picks one of eight from `colorKey`. */
  color?: AvatarColor;
  /** Something stable about the person, such as an id, so their color never changes. */
  colorKey?: string;
  ref?: Ref<ViewRef>;
}

export function Avatar({ src, alt, fallback, size = "md", color = "neutral", colorKey, style, ref, ...props }: AvatarProps) {
  const theme = useTheme();
  const metrics = AVATAR_SIZES[size];
  // The circle grows with the reader's text, so enlarged initials are never cut by it.
  const side = theme.space[metrics.side] * Math.min(AVATAR_GROWTH, Math.max(1, useWindowDimensions().fontScale));
  const paint = avatarPaint(theme, color === "auto" ? avatarSlot(colorKey ?? fallback) : color);
  const label = alt ?? fallback;
  const source = typeof src === "string" ? (src ? { uri: src } : undefined) : src;
  const address = typeof src === "object" ? JSON.stringify(src) : src;
  return (
    <View
      accessible={label !== ""}
      accessibilityRole={label ? "image" : undefined}
      accessibilityLabel={label || undefined}
      aria-hidden={label ? undefined : true}
      importantForAccessibility={label ? "yes" : "no-hide-descendants"}
      {...props}
      ref={ref}
      style={[styles.root, { width: side, height: side, borderRadius: theme.radius.full, backgroundColor: paint.background }, style]}
    >
      <BaseText aria-hidden numberOfLines={1} maxFontSizeMultiplier={AVATAR_GROWTH} style={[theme.type(metrics.text, "medium", "none"), { color: paint.ink }]}>{fallback}</BaseText>
      {source ? <Picture key={String(address)} source={source} /> : null}
    </View>
  );
}

/** Covers the initials once it has loaded, and settles into place. */
function Picture({ source }: { source: ImageSourcePropType }) {
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const shown = useSharedValue(0);
  const arrive = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ scale: reduced ? 1 : 1.08 - 0.08 * shown.value }] }));
  if (failed) return null;
  return (
    <Animated.Image
      source={source}
      alt=""
      accessible={false}
      resizeMode="cover"
      onLoad={() => { shown.value = fadeTo(1, "slow", "swift", reduced); }}
      onError={() => setFailed(true)}
      style={[StyleSheet.absoluteFill, styles.picture, arrive]}
    />
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 },
  picture: { width: "100%", height: "100%" },
});
