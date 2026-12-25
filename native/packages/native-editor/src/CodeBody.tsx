import { View } from "react-native";
import { CodeEditor } from "@virtari-packages/native-code";
import type { RowShared } from "./row-types";
import type { EditorBlock } from "@virtari-packages/native-editor-document";

/* Loaded only when a document holds a code block, so an editor without one never loads the highlighter. */
export default function CodeBody({ block, shared }: { block: EditorBlock; shared: RowShared }) {
  const { editable, labels, on } = shared;
  return (
    <View style={{ flex: 1 }}>
      <CodeEditor
        ref={(input) => on.register(block.id, input)}
        value={block.text}
        onValueChange={(text) => on.change(block.id, text)}
        language={block.language ?? "plaintext"}
        editorLabel={labels.codeLanguage}
        readOnly={!editable}
        showLineNumbers={false}
        wrap
        size="md"
        accessoryKeys={false}
        onFocus={() => on.focus(block.id)}
        onBlur={() => on.blur(block.id)}
        onKeyPress={(event) => { if (on.key(block.id, event.nativeEvent.key)) event.preventDefault(); }}
        onSelectionChange={(event) => on.select(block.id, event.nativeEvent.selection)}
      />
    </View>
  );
}
