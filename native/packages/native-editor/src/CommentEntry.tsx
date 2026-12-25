import { useState } from "react";
import { TextInput, View } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconX from "@tabler/icons-react-native/IconX";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, fieldFrameStyle } from "@virtari-packages/native-primitives";
import type { EditorLabels } from "./labels";

/** The row that replaces the tools while a note on the selection is written. */
export function CommentEntry({ labels, onDone }: { labels: EditorLabels["comment"]; onDone: (body: string | null) => void }) {
  const theme = useTheme();
  const [body, setBody] = useState("");
  const button = { width: theme.size.sm, height: theme.size.sm, alignItems: "center", justifyContent: "center" } as const;
  return (
    <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: theme.space[1] }}>
      <TextInput
        autoFocus
        value={body}
        onChangeText={setBody}
        placeholder={labels.body}
        placeholderTextColor={theme.color.textPlaceholder}
        accessibilityLabel={labels.body}
        returnKeyType="done"
        onSubmitEditing={() => onDone(body)}
        style={[fieldFrameStyle(theme, { radius: theme.radius.control }), theme.type("sm"), { flex: 1, minHeight: theme.size.sm, color: theme.color.text, paddingHorizontal: theme.space[3], paddingVertical: theme.space[2], includeFontPadding: false }]}
      />
      <Pressable accessibilityRole="button" accessibilityLabel={labels.save} disabled={!body.trim()} onPress={() => onDone(body)} scale="icon" radius={theme.radius.control} style={[button, { opacity: body.trim() ? 1 : theme.opacity.disabled }]}><Icon icon={IconCheck} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={labels.cancel} onPress={() => onDone(null)} scale="icon" radius={theme.radius.control} style={button}><Icon icon={IconX} /></Pressable>
    </View>
  );
}
