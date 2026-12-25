import { useMemo, type Ref } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { ContentStyleContext, controlText, useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { describeCombo, keyboardPlatform, type KeyboardPlatform } from "./shortcut";

export interface KbdProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}

/** A keycap, for people with a keyboard attached. */
export function Kbd({ style, children, ref, ...props }: KbdProps) {
  const theme = useTheme();
  const content = useMemo(() => ({ color: theme.color.text, ownsIcons: true, iconSize: 14, text: theme.type("xs", "medium", "normal", "mono") }), [theme]);
  return (
    <View
      {...props}
      ref={ref}
      style={[
        styles.cap,
        {
          minHeight: theme.space[6],
          minWidth: theme.space[6],
          paddingHorizontal: theme.space[1.5],
          borderRadius: theme.radius.kbd,
          borderColor: theme.color.border,
          backgroundColor: theme.color.bgSubtle,
        },
        style,
      ]}
    >
      <ContentStyleContext.Provider value={content}>{controlText(children, { numberOfLines: 1 })}</ContentStyleContext.Provider>
    </View>
  );
}

export interface KbdShortcutProps extends Omit<KbdProps, "children"> {
  /** Such as `mod+k`. `mod` is Command on Apple keyboards and Control elsewhere. */
  combo: string;
  /** Only for a known other computer, or documentation. */
  platform?: KeyboardPlatform;
}

/** Shows a shortcut in the signs of the platform and speaks its names. `accessibilityLabel` replaces the English names. */
export function KbdShortcut({ combo, platform = keyboardPlatform(), accessibilityLabel, style, ...props }: KbdShortcutProps) {
  const { shown, spoken } = describeCombo(combo, platform);
  return (
    <Kbd accessible role="img" {...props} accessibilityLabel={accessibilityLabel ?? spoken} style={[{ direction: "ltr" }, style]}>{shown}</Kbd>
  );
}

const styles = StyleSheet.create({
  // The thicker foot is what makes it read as a key.
  cap: { flexDirection: "row", alignItems: "center", justifyContent: "center", alignSelf: "flex-start", borderWidth: 1, borderBottomWidth: 2 },
});
