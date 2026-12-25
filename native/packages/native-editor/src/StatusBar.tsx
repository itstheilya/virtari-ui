import { useMemo } from "react";
import { View } from "react-native";
import { BaseText, useTheme } from "@virtari-packages/native-core";
import type { EditorLabels } from "./labels";
import { editorMetrics } from "@virtari-packages/native-editor-document";
import type { EditorValue } from "@virtari-packages/native-editor-document";

/** Words and characters under the document, and how much of `maxLength` is used. */
export function StatusBar({ value, maxLength, labels }: { value: EditorValue; maxLength?: number; labels: EditorLabels["status"] }) {
  const theme = useTheme();
  const { wordCount, characterCount } = useMemo(() => editorMetrics(value), [value]);
  const full = maxLength !== undefined && characterCount >= maxLength;
  const fill = (text: string) => text.replace("{words}", String(wordCount)).replace("{characters}", String(characterCount)).replace("{max}", String(maxLength));
  const style = [theme.type("xs"), { color: theme.color.textMuted, fontVariant: ["tabular-nums" as const] }];
  return (
    <View accessibilityRole="summary" style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: theme.space[3], marginTop: theme.space[3], paddingTop: theme.space[2], borderTopWidth: 1, borderTopColor: theme.color.borderSubtle }}>
      <BaseText style={style}>{fill(labels.words)}</BaseText>
      <BaseText accessibilityLiveRegion={full ? "polite" : "none"} style={[style, full ? { color: theme.color.dangerText, fontWeight: theme.fontWeight.semibold } : null]}>{fill(maxLength === undefined ? labels.characters : labels.limit)}</BaseText>
    </View>
  );
}
