import { useState } from "react";
import { View } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconX from "@tabler/icons-react-native/IconX";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Input } from "@virtari-packages/native-input";
import type { EditorLabels } from "./labels";

/** The row that replaces the tools while a note on the selection is written. */
export function CommentEntry({ labels, onDone }: { labels: EditorLabels["comment"]; onDone: (body: string | null) => void }) {
  const theme = useTheme();
  const [body, setBody] = useState("");
  return (
    <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: theme.space[1] }}>
      <View style={{ flex: 1 }}>
        <Input
          size="sm"
          autoFocus
          value={body}
          onChangeText={setBody}
          placeholder={labels.body}
          accessibilityLabel={labels.body}
          returnKeyType="done"
          onSubmitEditing={() => onDone(body)}
        />
      </View>
      <Button variant="ghost" color="contrast" size="sm" iconOnly accessibilityLabel={labels.save} disabled={!body.trim()} onPress={() => onDone(body)}><Icon icon={IconCheck} /></Button>
      <Button variant="ghost" color="contrast" size="sm" iconOnly accessibilityLabel={labels.cancel} onPress={() => onDone(null)}><Icon icon={IconX} /></Button>
    </View>
  );
}
