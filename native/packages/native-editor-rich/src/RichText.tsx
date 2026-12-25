import { useMemo } from "react";
import { Linking, Platform, StyleSheet, View, type StyleProp, type TextStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { useEvent } from "@virtari-packages/native-utils";
import { colorsForTheme } from "./colors";
import { EnrichedText, assertEngine } from "./engine";
import { richBody, richSelection, richTextHtmlStyle } from "./RichEditor.tokens";
import { isSafeHref, sanitizeHtml } from "./sanitize";
import { readableHtml } from "./support";

export interface RichTextMention { text: string; indicator: string; attributes: Record<string, string> }
export interface RichTextImage { uri: string; width: number; height: number }

export interface RichTextProps {
  /** The document, as `RichEditor` gives it out. It is sanitized before it is drawn. */
  html: string;
  /** A link was pressed. Default opens web, mail, phone and message addresses with `Linking`; anything else is never opened. */
  onLinkPress?: (href: string) => void;
  onMentionPress?: (mention: RichTextMention) => void;
  onImagePress?: (image: RichTextImage) => void;
  /** Lets people select and copy the text. */
  selectable?: boolean;
  /** Cuts the document after this many lines, with an ellipsis. */
  numberOfLines?: number;
  accessibilityLabel?: string;
  style?: StyleProp<TextStyle>;
  testID?: string;
}

/**
 * Shows a document from `RichEditor` with the same look, without an input. A document from another editor is shown as fully as the
 * engine can draw it: see `readableHtml` for what tables, toggles, callouts, dividers, captions and video become.
 */
export function RichText({ html, onLinkPress, onMentionPress, onImagePress, selectable = false, numberOfLines, accessibilityLabel, style, testID }: RichTextProps) {
  assertEngine("EnrichedTextView");
  const theme = useTheme();
  const shown = useMemo(() => colorsForTheme(sanitizeHtml(readableHtml(html)), theme), [html, theme]);
  const htmlStyle = useMemo(() => richTextHtmlStyle(theme), [theme]);
  const textStyle = useMemo(() => StyleSheet.flatten([richBody(theme), style]) as TextStyle, [theme, style]);
  const link = useEvent((event: { url: string }) => {
    if (!isSafeHref(event.url)) return;
    if (onLinkPress) onLinkPress(event.url);
    else void Linking.openURL(event.url).catch(() => {});
  });
  const mention = useEvent((event: RichTextMention) => onMentionPress?.(event));
  const image = useEvent((event: { image: RichTextImage }) => onImagePress?.(event.image));
  const text = (
    <EnrichedText
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      htmlStyle={htmlStyle}
      style={textStyle}
      selectable={selectable}
      selectionColor={richSelection(theme)}
      numberOfLines={numberOfLines}
      onLinkPress={link}
      onMentionPress={onMentionPress ? mention : undefined}
      onImagePress={onImagePress ? image : undefined}
    >
      {shown}
    </EnrichedText>
  );
  // The engine's web build takes no name or test id, and its list markers and quote bar are placed from the left: in a right-to-left page they would land on the words.
  return Platform.OS === "web" ? <View role={accessibilityLabel ? "group" : undefined} aria-label={accessibilityLabel} testID={testID} style={WEB_FRAME}>{text}</View> : text;
}

const WEB_FRAME = { direction: "ltr" } as const;
