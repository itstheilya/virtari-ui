import { useMemo } from "react";
import { ScrollView, Text as RNText, View } from "react-native";
import { directionProps } from "@virtari-packages/native-core";
import { DIFF_MARK } from "./Code.tokens";
import { CodeFrame, CodeSpans, useCodeText, type CodeFrameProps } from "./CodeFrame";
import { tokenize, type CodeLanguage } from "./tokenize";

export type CodeBlockDiff = "none" | "unified";

export interface CodeBlockProps extends CodeFrameProps {
  /** The source to show. */
  code: string;
  /** Spoken name of the source. Defaults to the filename. */
  codeLabel?: string;
  language?: CodeLanguage;
  showLineNumbers?: boolean;
  /** Line numbers to tint, counted from 1. */
  highlightLines?: number[];
  /** `unified` colors lines that start with `+` or `-`. It does not compute a diff. */
  diff?: CodeBlockDiff;
  /** Wraps long lines. Without it the block scrolls sideways. */
  wrap?: boolean;
  /** Tallest the body gets, in points, before it scrolls. */
  maxHeight?: number;
}

/** Read-only source with highlighting. */
export function CodeBlock({
  code, codeLabel, language = "plaintext", showLineNumbers = false, highlightLines, diff = "none", wrap = false, maxHeight,
  variant = "card", size = "md", filename, ...frame
}: CodeBlockProps) {
  const { metrics, text, chrome } = useCodeText(size, variant);
  const lines = useMemo(() => tokenize(code, language), [code, language]);
  const sources = useMemo(() => code.split("\n"), [code]);
  const marked = useMemo(() => new Set(highlightLines), [highlightLines]);
  const digits = String(lines.length).length;
  const Body = maxHeight === undefined ? View : ScrollView;

  const rows = (
    <View style={{ paddingVertical: metrics.padBlock, minWidth: "100%" }}>
      {lines.map((tokens, index) => {
        const source = sources[index] ?? "";
        const change = diff === "unified" ? (source.startsWith("+") ? "add" : source.startsWith("-") ? "remove" : null) : null;
        return (
          <View
            key={index}
            style={{
              flexDirection: "row",
              paddingHorizontal: metrics.padInline,
              backgroundColor: change === "add" ? chrome.diffAdd : change === "remove" ? chrome.diffRemove : marked.has(index + 1) ? chrome.lineHighlight : undefined,
              borderLeftWidth: diff === "unified" ? DIFF_MARK : 0,
              borderLeftColor: change === "add" ? chrome.diffAddMark : change === "remove" ? chrome.diffRemoveMark : "transparent",
            }}
          >
            {showLineNumbers ? (
              <RNText
                aria-hidden
                importantForAccessibility="no"
                accessibilityElementsHidden
                style={[text, { color: chrome.gutter, textAlign: "right", minWidth: digits * metrics.advance, marginRight: metrics.gutter }]}
              >
                {index + 1}
              </RNText>
            ) : null}
            <RNText style={[text, wrap ? { flex: 1 } : null]}><CodeSpans tokens={tokens} /></RNText>
          </View>
        );
      })}
    </View>
  );

  return (
    <CodeFrame {...frame} source={code} language={language} filename={filename} variant={variant} size={size}>
      <Body
        style={maxHeight === undefined ? null : { maxHeight }}
        nestedScrollEnabled={maxHeight === undefined ? undefined : true}
        accessibilityLabel={codeLabel ?? filename ?? "Code example"}
        {...directionProps("ltr")}
      >
        {wrap ? <View style={LTR}>{rows}</View> : (
          // Android hands a sideways drag to this scroller only when it is marked as nested inside the page's own.
          <ScrollView horizontal nestedScrollEnabled style={LTR} contentContainerStyle={GROW} showsHorizontalScrollIndicator={false}>{rows}</ScrollView>
        )}
      </Body>
    </CodeFrame>
  );
}

const LTR = { direction: "ltr" } as const;
const GROW = { minWidth: "100%" } as const;
