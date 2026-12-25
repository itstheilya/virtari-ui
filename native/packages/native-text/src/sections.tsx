import { cloneElement, useMemo, type ReactElement, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { ContentStyleContext, ICON_BESIDE, useTheme, type TextSize } from "@virtari-packages/native-core";
import type { TextAlign } from "./Text.tokens";

export interface SectionProps {
  /** An icon before the text. It takes its size from the text, so give it none. */
  leftSection?: ReactNode;
  /** An icon after the text. */
  rightSection?: ReactNode;
}

const JUSTIFY = { start: "flex-start", center: "center", end: "flex-end", justify: "flex-start" } as const;

/** React Native lays a view inside text on the baseline, so an icon stands in a row beside the text, on its first line. */
export function Sections({ size, lineHeight, color, align = "start", leftSection, rightSection, children }: SectionProps & {
  size: TextSize;
  lineHeight: number;
  color: string;
  align?: TextAlign;
  children: ReactElement<{ style?: unknown }>;
}) {
  const theme = useTheme();
  const content = useMemo(() => ({ color, iconSize: ICON_BESIDE[size], ownsIcons: true }), [color, size]);
  const slot = (section: ReactNode) => section == null ? null : (
    <View style={[styles.slot, { height: lineHeight }]}>
      <ContentStyleContext.Provider value={content}>{section}</ContentStyleContext.Provider>
    </View>
  );
  return (
    <View style={[styles.row, { gap: theme.spacing.gapIcon, justifyContent: JUSTIFY[align] }]}>
      {slot(leftSection)}
      {cloneElement(children, { style: [children.props.style, styles.text] })}
      {slot(rightSection)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start" },
  slot: { justifyContent: "center", flexShrink: 0 },
  text: { flexShrink: 1 },
});
