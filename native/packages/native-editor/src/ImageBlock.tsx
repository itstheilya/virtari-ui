import { useState } from "react";
import { Image, TextInput, View } from "react-native";
import IconAdjustmentsHorizontal from "@tabler/icons-react-native/IconAdjustmentsHorizontal";
import { BaseText, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, fieldFrameStyle } from "@virtari-packages/native-primitives";
import { EDITOR, smallText } from "./Editor.tokens";
import type { RowShared } from "./row-types";
import { safeImageSource } from "@virtari-packages/native-editor-document";
import type { EditorBlock, EditorImageWidth } from "@virtari-packages/native-editor-document";

const WIDTHS: EditorImageWidth[] = ["small", "wide", "full"];

/** A picture with its caption. While editing, the caption is a field and a button opens the width and the description. */
export function ImageBlock({ block, shared }: { block: EditorBlock; shared: RowShared }) {
  const theme = useTheme();
  const { editable, labels, on } = shared;
  const [ratio, setRatio] = useState(block.aspectRatio);
  const [options, setOptions] = useState(false);
  const width = block.width ?? "full";
  const caption = smallText(theme);
  const src = safeImageSource(block.src);
  return (
    <View style={{ flex: 1, gap: theme.space[1.5] }}>
      <View style={{ width: `${EDITOR.imageWidth[width] * 100}%`, alignSelf: "center" }}>
        <Image
          source={{ uri: src || undefined }}
          accessible
          accessibilityRole="image"
          accessibilityLabel={block.text || block.caption || undefined}
          resizeMode="cover"
          onLoad={(event) => {
            const source = (event.nativeEvent as { source?: { width?: number; height?: number } }).source;
            if (!block.aspectRatio && source?.width && source.height) setRatio(source.width / source.height);
          }}
          style={{ width: "100%", aspectRatio: ratio ?? EDITOR.imageRatio, borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.bgMuted }}
        />
        {editable ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={labels.image.options}
            accessibilityState={{ expanded: options }}
            onPress={() => setOptions((now) => !now)}
            scale="icon"
            radius={theme.radius.control}
            style={{ position: "absolute", top: theme.space[2], end: theme.space[2], width: theme.size["2xs"], height: theme.size["2xs"], alignItems: "center", justifyContent: "center", backgroundColor: theme.color.surfaceRaised, boxShadow: theme.shadow.sm }}
          >
            <Icon icon={IconAdjustmentsHorizontal} size={18} />
          </Pressable>
        ) : null}
      </View>
      {editable ? (
        <TextInput
          value={block.caption ?? ""}
          onChangeText={(text) => on.patch(block.id, { caption: text || undefined })}
          placeholder={labels.image.caption}
          placeholderTextColor={theme.color.textPlaceholder}
          accessibilityLabel={labels.image.caption}
          multiline
          scrollEnabled={false}
          style={[caption, { color: theme.color.textMuted, textAlign: "center", padding: 0, includeFontPadding: false, minHeight: caption.lineHeight }]}
        />
      ) : block.caption ? <BaseText style={[caption, { color: theme.color.textMuted, textAlign: "center" }]}>{block.caption}</BaseText> : null}
      {editable && options ? (
        <View style={{ gap: theme.space[2] }}>
          <View accessibilityRole="radiogroup" accessibilityLabel={labels.image.width} style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.space[2] }}>
            {WIDTHS.map((choice) => {
              const chosen = choice === width;
              return (
                <Pressable
                  key={choice}
                  accessibilityRole="radio"
                  accessibilityLabel={labels.image[choice]}
                  accessibilityState={{ checked: chosen }}
                  onPress={() => on.patch(block.id, { width: choice === "full" ? undefined : choice })}
                  scale="chip"
                  radius={theme.radius.full}
                  style={{ minHeight: theme.size["2xs"], justifyContent: "center", paddingHorizontal: theme.space[3], backgroundColor: chosen ? theme.color.primaryBg : theme.color.surfaceContainer }}
                >
                  <BaseText style={[theme.type("sm", "medium"), { color: chosen ? theme.color.primaryText : theme.color.text }]}>{labels.image[choice]}</BaseText>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            value={block.text}
            onChangeText={(text) => on.patch(block.id, { text })}
            placeholder={labels.image.alt}
            placeholderTextColor={theme.color.textPlaceholder}
            accessibilityLabel={labels.image.alt}
            style={[fieldFrameStyle(theme, { radius: theme.radius.control }), theme.type("sm"), { color: theme.color.text, minHeight: theme.size.sm, paddingHorizontal: theme.space[3], paddingVertical: theme.space[2], includeFontPadding: false }]}
          />
        </View>
      ) : null}
    </View>
  );
}
