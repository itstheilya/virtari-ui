import type { ReactNode, Ref } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { controlText, useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { LABEL_SIZE, LINE } from "./Separator.tokens";

export interface SeparatorProps extends Omit<ViewProps, "ref" | "children"> {
  orientation?: "horizontal" | "vertical";
  /** Only a line to look at. Pass false when it separates sections a reader should know about. */
  decorative?: boolean;
  /** Words in the middle of a horizontal line. They are always read. */
  label?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function Separator({ orientation = "horizontal", decorative = true, label, style, ref, ...props }: SeparatorProps) {
  const theme = useTheme();
  const line = { backgroundColor: theme.color.borderMuted };
  const role = decorative ? undefined : { role: "separator" as const, "aria-orientation": orientation };
  if (label && orientation === "horizontal") {
    return (
      <View {...role} {...props} ref={ref} style={[styles.labeled, { gap: theme.space[3] }, style]}>
        <View style={[styles.rule, line]} />
        {controlText(label, { style: [theme.type(LABEL_SIZE), styles.label, { color: theme.color.textMuted }] })}
        <View style={[styles.rule, line]} />
      </View>
    );
  }
  return <View {...role} {...props} ref={ref} style={[orientation === "vertical" ? styles.vertical : styles.horizontal, line, style]} />;
}

const styles = StyleSheet.create({
  horizontal: { height: LINE, alignSelf: "stretch", flexShrink: 0 },
  vertical: { width: LINE, alignSelf: "stretch", flexShrink: 0 },
  labeled: { flexDirection: "row", alignItems: "center", alignSelf: "stretch" },
  rule: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 16, height: LINE },
  label: { flexShrink: 1, textAlign: "center" },
});
