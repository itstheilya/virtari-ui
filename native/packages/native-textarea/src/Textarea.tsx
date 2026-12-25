import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import { Platform, useWindowDimensions, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from "react-native";
import { useTheme, type FieldControlProps } from "@virtari-packages/native-core";
import { InputShell, TextControl } from "@virtari-packages/native-input";
import { composeHandlers, mergeRefs, type TextInputRef } from "@virtari-packages/native-utils";
import { textareaMetrics, type TextareaSize } from "./Textarea.tokens";

export interface TextareaProps extends Omit<TextInputProps, "style" | "ref" | "editable" | "multiline" | "numberOfLines" | "readOnly">, Pick<FieldControlProps, "invalid" | "required" | "disabled" | "readOnly"> {
  size?: TextareaSize;
  /** Rows shown when empty. */
  minRows?: number;
  /** Rows it grows to before it scrolls inside. `Infinity` never scrolls. */
  maxRows?: number;
  /** Grows with what is typed. Off, it stays at `minRows` and scrolls. */
  autoGrow?: boolean;
  /** Lays out the frame. */
  style?: StyleProp<ViewStyle>;
  /** Styles the text. */
  inputStyle?: StyleProp<TextStyle>;
  ref?: Ref<TextInputRef>;
}

type Measurable = { style?: { height: string }; scrollHeight?: number };

/** A text field for more than one line. It grows with its text between `minRows` and `maxRows`. */
export function Textarea({ size = "md", minRows = 3, maxRows = 8, autoGrow = true, style, inputStyle, onChangeText, onLayout, ref, ...props }: TextareaProps) {
  const theme = useTheme();
  // Rows are counted in the reader's text size, or enlarged text would show half as many.
  const { fontScale } = useWindowDimensions();
  const metrics = textareaMetrics(theme, size, Platform.OS === "web" ? 1 : fontScale);
  const input = useRef<TextInputRef>(null);
  const min = metrics.height(minRows);
  const max = autoGrow ? metrics.height(Math.max(minRows, maxRows)) : min;
  // A browser's textarea does not grow by itself, so its content is measured. Native ones do.
  const [content, setContent] = useState<number | null>(null);
  const measure = useCallback(() => {
    const node = input.current as unknown as Measurable | null;
    if (Platform.OS !== "web" || !node?.style) return;
    const held = node.style.height;
    // Not `auto`: a browser's textarea is two rows tall by itself.
    node.style.height = "0px";
    const height = node.scrollHeight ?? 0;
    node.style.height = held;
    setContent(height);
  }, []);
  useEffect(measure, [measure, props.value, size, fontScale]);
  const grown = content === null ? null : Math.min(max, Math.max(min, content));

  return (
    <InputShell multiline size={size} style={style}>
      <TextControl
        {...props}
        multiline
        size={size}
        ref={mergeRefs(input, ref)}
        onChangeText={composeHandlers(onChangeText, measure)}
        onLayout={composeHandlers(onLayout, measure)}
        scrollEnabled={Number.isFinite(max) ? undefined : false}
        inputStyle={[
          { lineHeight: metrics.lineHeight, paddingVertical: metrics.pad, minHeight: min, maxHeight: Number.isFinite(max) ? max : undefined },
          grown === null ? null : { height: grown },
          inputStyle,
        ]}
      />
    </InputShell>
  );
}
