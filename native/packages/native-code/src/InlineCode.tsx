import type { Ref } from "react";
import { Text as RNText, type TextProps } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { TextRef } from "@virtari-packages/native-utils";
import { inlineCodePaint, type InlineCodeColor } from "./Code.tokens";
import { monoFamily } from "./CodeFrame";

export interface InlineCodeProps extends Omit<TextProps, "ref"> {
  color?: InlineCodeColor;
  ref?: Ref<TextRef>;
}

/** A word or two of code inside a sentence. Put it inside `Text`: it takes the size of the text around it. */
export function InlineCode({ color = "neutral", style, ref, ...props }: InlineCodeProps) {
  const theme = useTheme();
  const paint = inlineCodePaint(theme, color);
  return (
    <RNText
      {...props}
      ref={ref}
      style={[
        {
          fontFamily: monoFamily(theme),
          color: paint.ink,
          backgroundColor: paint.background,
          // Nested native text draws the fill only. Padding, border and radius appear on web and on a standalone InlineCode.
          paddingHorizontal: theme.space[1],
          borderRadius: theme.radius.codeInline,
          borderWidth: 1,
          borderColor: paint.border,
        },
        style,
      ]}
    />
  );
}
