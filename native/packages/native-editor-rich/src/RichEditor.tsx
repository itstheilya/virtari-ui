import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, Image, Keyboard, Platform, View, useWindowDimensions, type LayoutChangeEvent, type ReturnKeyTypeOptions, type StyleProp, type ViewStyle } from "react-native";
import { BaseText, useFieldControl, useTheme, type FieldControlProps } from "@virtari-packages/native-core";
import { EditorToolbar, ToolbarLinkEntry, type EditorToolbarLabels, type ToolbarLinkLabels, type ToolbarSuggestion } from "@virtari-packages/native-editor-toolbar";
import type { IconComponent } from "@virtari-packages/native-icons";
import { fieldFrameStyle } from "@virtari-packages/native-primitives";
import { useEvent } from "@virtari-packages/native-utils";
import { colorsForStorage, colorsForTheme, highlightSwatches, textSwatches } from "./colors";
import { EnrichedTextInput, assertEngine, type EnrichedTextInputInstance, type OnChangeStateEvent, type OnLinkDetected, type TextShortcut } from "./engine";
import { RICH_EDITOR_LABELS, fill, type RichEditorLabels } from "./labels";
import { RICH, richBody, richHtmlStyle, richSelection } from "./RichEditor.tokens";
import { htmlToText, isSafeHref, isSafeImageSource, sanitizeHtml } from "./sanitize";
import { engineHtml, readableHtml, richSupport, type RichSupport } from "./support";
import { RICH_EDITOR_TOOLS, buildTools, clearFormatting, type RichEditorTool, type RichHeadingLevel } from "./tools";

/** The same shape `onRequestImage` has in native-editor. `alt` is not kept: the engine's image has no description. */
export interface RichEditorImage { src: string; alt?: string; aspectRatio?: number }

/** An image the system pasted: a local address, to upload before it goes into the document. */
export interface RichPastedImage { uri: string; type: string; width: number; height: number }

export interface RichMentionItem {
  key: string;
  /** Shown in the list. Also the text of the mention, after the sign, unless `text` is given. */
  label: string;
  description?: string;
  icon?: IconComponent;
  /** Drawn in place of the icon, for example an Avatar. */
  leading?: ReactNode;
  /** The whole text put into the document, sign included. */
  text?: string;
  /** Kept on the mention in the HTML. Start each name with `data-`: the web build drops other names. */
  attributes?: Record<string, string>;
}

export interface RichMentionSource {
  /** One character that starts the list while typing, such as `@` or `#`. */
  indicator: string;
  /** What to offer for the characters typed after the sign. May be async; a slower earlier answer is dropped. */
  search: (query: string) => RichMentionItem[] | Promise<RichMentionItem[]>;
}

export interface RichEditorMenuItem {
  text: string;
  onPress: (context: { text: string; selection: { start: number; end: number } }) => void;
  visible?: boolean;
}

export interface RichEditorMetrics { text: string; characterCount: number; wordCount: number; isEmpty: boolean }

export interface RichEditorHandle {
  focus: () => void;
  blur: () => void;
  /** The document as HTML, with theme colors stored in their standard form. Ask for it when saving or sending. */
  getHTML: () => Promise<string>;
  /** Replaces the document. The HTML is sanitized first. */
  setValue: (html: string) => void;
  clear: () => void;
  /** The plain text as of the last change. */
  getText: () => string;
  getMetrics: () => RichEditorMetrics;
  setSelection: (start: number, end: number) => void;
  /** Presses a tool by name, as the bar would. */
  toggle: (tool: Exclude<RichEditorTool, "heading" | "align" | "textColor" | "highlight" | "fontSize" | "link" | "image" | "mention">) => void;
  /** 0 returns the paragraph to plain text. */
  setHeading: (level: 0 | RichHeadingLevel) => void;
  /** Puts an image at the caret. Resolves to false when the address is not allowed or the caret is where the engine takes no image. */
  insertImage: (image: RichEditorImage) => Promise<boolean>;
  /** Links the selection, or inserts `text` as a link at the caret. False when the address is not a web, mail, phone or message link. */
  insertLink: (href: string, text?: string) => boolean;
  /** Turns what was typed after the sign into a mention, or inserts one at the caret after `startMention`. */
  insertMention: (indicator: string, text: string, attributes?: Record<string, string>) => void;
  /** Types the sign at the caret and opens its list. */
  startMention: (indicator: string) => void;
}

export interface RichEditorProps extends Pick<FieldControlProps, "invalid" | "required" | "disabled" | "readOnly" | "accessibilityLabel" | "accessibilityHint"> {
  /** HTML or plain text shown at first. Later changes are ignored: use `ref.setValue`. */
  defaultValue?: string;
  /**
   * The document holds what the engine cannot: a table, a list inside a list, a divider, media, a callout, a toggle and the like.
   * Called before anything can be edited, with what would be lost, for `defaultValue` and for every `setValue`.
   */
  onUnsupportedContent?: (support: RichSupport) => void;
  /**
   * Such a document is shown read-only, because saving it would save the loss. True lets people edit it anyway. Default false.
   */
  allowLossyEditing?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  /** `field` has the frame of an input. `plain` has none, for a full-screen document. */
  variant?: "field" | "plain";
  /** Lines of body text the box is tall when empty. Default 3. */
  minRows?: number;
  /** Lines it grows to before it scrolls inside. Default `Infinity`: it grows and the page scrolls. */
  maxRows?: number;
  /** The formatting bar. Default true. Mention lists are drawn by the bar, so they need it. */
  toolbar?: boolean;
  /** `keyboard` floats on the keyboard, `top` sits above the text. `auto` (default) is `top` when the editor itself is at least 600 points wide. */
  toolbarPlacement?: "auto" | "keyboard" | "top";
  /** The tools the bar offers, by name. Default all; `image` needs `onRequestImage` and `mention` needs `mentions`. */
  tools?: RichEditorTool[];
  /** Heading levels the text style tool offers. Default 1 to 6. */
  headingLevels?: RichHeadingLevel[];
  /** Plain text after every change. */
  onChangeText?: (text: string) => void;
  /** The HTML a moment after the last change, not on every key. For the exact document at a point in time use `ref.getHTML()`. */
  onChangeHtml?: (html: string) => void;
  /** Milliseconds without a change before `onChangeHtml` fires. Default 400. */
  htmlDelay?: number;
  /** Called when the image tool is pressed. Open your picker, upload, and resolve with the address, or with nothing to cancel. */
  onRequestImage?: () => Promise<RichEditorImage | null | undefined>;
  /** Called with images pasted from the clipboard. Upload them and resolve with what to insert, in order. Without it a pasted image is ignored. */
  onPasteImages?: (images: RichPastedImage[]) => Promise<Array<RichEditorImage | null | undefined> | null | undefined>;
  /** People, tags or anything else offered while typing after a sign. */
  mentions?: RichMentionSource[];
  /** `# ` to `###### `, `- `, `1. `, `[] `, `> `, three backticks, and `**bold**`, `*italic*`, `~~strike~~` and `` `code` `` format while typing. Default true. */
  markdownShortcuts?: boolean;
  /** Addresses typed as a whole word become links. Default true. */
  autoLink?: boolean;
  /** Extra entries in the system's selection menu. iOS and Android only. */
  contextMenuItems?: RichEditorMenuItem[];
  /** Characters allowed. Typing is not stopped: past the limit the counter and the frame turn to the error state. */
  maxLength?: number;
  /** Shows the word count under the text, or the characters used when `maxLength` is set. */
  showCount?: boolean;
  /** What the return key does. `submit` and `blurAndSubmit` call `onSubmit` instead of adding a line, for a chat box. Default `newline`. */
  submitBehavior?: "newline" | "submit" | "blurAndSubmit";
  onSubmit?: (text: string) => void;
  returnKeyType?: ReturnKeyTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Points of the bottom the bar and the keyboard cover, to pad a scroll view with. */
  onToolbarInsetChange?: (points: number) => void;
  /** Built-in words, for translation. */
  labels?: Partial<RichEditorLabels>;
  toolbarLabels?: Partial<EditorToolbarLabels>;
  linkLabels?: Partial<ToolbarLinkLabels>;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<RichEditorHandle>;
  testID?: string;
}

const WEB = Platform.OS === "web";
const ALL_LEVELS: RichHeadingLevel[] = [1, 2, 3, 4, 5, 6];
const SHORTCUTS: TextShortcut[] = [
  { trigger: "# ", style: "h1" }, { trigger: "## ", style: "h2" }, { trigger: "### ", style: "h3" },
  { trigger: "#### ", style: "h4" }, { trigger: "##### ", style: "h5" }, { trigger: "###### ", style: "h6" },
  { trigger: "- ", style: "unordered_list" }, { trigger: "1. ", style: "ordered_list" }, { trigger: "[] ", style: "checkbox_list" },
  { trigger: "> ", style: "blockquote" }, { trigger: "``` ", style: "codeblock" },
  { trigger: "**", style: "bold" }, { trigger: "*", style: "italic" }, { trigger: "~~", style: "strikethrough" }, { trigger: "`", style: "inline_code" },
];
const NO_SHORTCUTS: TextShortcut[] = [];
/* The engine's web build places list markers and the quote bar from the left, so in a right-to-left page they would land on the words. */
const WEB_FRAME = { direction: "ltr" } as const;

/** Counts what a reader sees: the engine marks images and empty lines with characters that are not text. */
export function richMetrics(text: string): RichEditorMetrics {
  const plain = text.replace(/[\u200b\ufffc\ufeff]/g, "");
  const words = plain.trim().split(/\s+/).filter(Boolean);
  return { text: plain, characterCount: [...plain.replace(/\n/g, "")].length, wordCount: words.length, isEmpty: plain.trim().length === 0 };
}

/**
 * A rich text editor that is one native text input: a selection runs across
 * paragraphs, and autocorrect, dictation and the system menus work as in any
 * field. It holds its own document and gives it out as HTML on demand.
 */
export function RichEditor({
  defaultValue, onUnsupportedContent, allowLossyEditing = false, placeholder, autoFocus = false, variant = "field", minRows = RICH.minRows, maxRows = Infinity,
  toolbar = true, toolbarPlacement = "auto", tools = RICH_EDITOR_TOOLS, headingLevels = ALL_LEVELS,
  onChangeText, onChangeHtml, htmlDelay = RICH.htmlDelay, onRequestImage, onPasteImages, mentions, markdownShortcuts = true, autoLink = true, contextMenuItems,
  maxLength, showCount = false, submitBehavior = "newline", onSubmit, returnKeyType, autoCapitalize, autoCorrect,
  onFocus, onBlur, onToolbarInsetChange, labels: ownLabels, toolbarLabels, linkLabels,
  invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly, accessibilityLabel, accessibilityHint, style, ref, testID,
}: RichEditorProps) {
  assertEngine("EnrichedTextInputView");
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();
  const field = useFieldControl({ accessibilityLabel, accessibilityHint, invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly });
  // What the engine would drop is found before it reads the document, which is the last moment it can be known.
  const [support, setSupport] = useState(() => richSupport(defaultValue ?? ""));
  const locked = !support.supported && !allowLossyEditing;
  const editable = !field.disabled && !field.readOnly && !locked;
  const warn = useEvent((found: RichSupport) => { if (!found.supported) onUnsupportedContent?.(found); });
  // Once for the document it opened with.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => warn(support), []);
  const labels = useMemo<RichEditorLabels>(() => ({
    ...RICH_EDITOR_LABELS, ...ownLabels, colors: { ...RICH_EDITOR_LABELS.colors, ...ownLabels?.colors }, fontSizes: { ...RICH_EDITOR_LABELS.fontSizes, ...ownLabels?.fontSizes },
  }), [ownLabels]);

  const engine = useRef<EnrichedTextInputInstance>(null);
  // The engine reads `defaultValue` once, and its web build starts over when the string changes.
  const [initial] = useState(() => colorsForTheme(sanitizeHtml((locked ? readableHtml : engineHtml)(defaultValue ?? "")), theme));
  const text = useRef<string | null>(null);
  const [metrics, setMetrics] = useState(() => richMetrics(htmlToText(initial)));
  const [state, setState] = useState<OnChangeStateEvent | null>(null);
  const [focused, setFocused] = useState(false);
  const [width, setWidth] = useState(0);
  const selection = useRef({ start: 0, end: 0, text: "" });
  const detected = useRef<OnLinkDetected | null>(null);
  const [link, setLink] = useState<{ href: string; text: string; start: number; end: number; existing: boolean } | null>(null);
  const [mention, setMention] = useState<{ indicator: string; query: string } | null>(null);
  const [found, setFound] = useState<RichMentionItem[] | null>(null);

  /* HTML out: asked for after a pause, because the engine parses the whole document for it. */
  const shown = useRef(theme);
  const sent = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const emitHtml = useEvent(onChangeHtml);
  // A document that is shown but may not be edited is given back as it came: what the engine holds of it is already less.
  const kept = useRef<string | null>(locked ? defaultValue ?? "" : null);
  useEffect(() => { if (!locked) kept.current = null; }, [locked]);
  const readHtml = useCallback(async () => kept.current ?? colorsForStorage(await engine.current!.getHTML(), shown.current), []);
  const flush = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (!engine.current) return;
    readHtml().then((html) => { if (html !== sent.current) { sent.current = html; emitHtml(html); } }, () => {});
  }, [readHtml, emitHtml]);
  const wantsHtml = Boolean(onChangeHtml);
  const touch = useCallback(() => {
    if (!wantsHtml) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, htmlDelay);
  }, [wantsHtml, flush, htmlDelay]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  /* Role colors in the document follow the theme: the engine holds fixed values, so they are written again when the theme's change. */
  const palette = useMemo(() => [...textSwatches(theme), ...highlightSwatches(theme)].map((swatch) => swatch.value).join(), [theme]);
  useEffect(() => {
    const before = shown.current;
    if (before === theme) return;
    shown.current = theme;
    const input = engine.current;
    if (!input) return;
    let current = true;
    input.getHTML().then((html) => {
      const next = colorsForTheme(colorsForStorage(html, before), theme);
      if (current && next !== html) input.setValue(next);
    }, () => {});
    return () => { current = false; };
  // `palette` changes exactly when a role color does.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [palette]);

  const run = useCallback((command: (input: EnrichedTextInputInstance) => void) => {
    if (!engine.current) return;
    command(engine.current);
    touch();
  }, [touch]);

  const changeText = useEvent((value: string) => {
    text.current = value;
    const next = richMetrics(value);
    if (maxLength !== undefined && next.characterCount > maxLength && metrics.characterCount <= maxLength) {
      AccessibilityInfo.announceForAccessibility(fill(labels.overLimit, { count: next.characterCount - maxLength }));
    }
    if (showCount || maxLength !== undefined) setMetrics(next);
    onChangeText?.(next.text);
    touch();
  });

  /* Mentions */
  const sources = useMemo(() => mentions ?? [], [mentions]);
  const indicators = useMemo(() => sources.map((source) => source.indicator), [sources]);
  const request = useRef(0);
  const indicator = mention?.indicator, query = mention?.query;
  useEffect(() => {
    if (indicator === undefined || query === undefined) { request.current++; setFound(null); return; }
    const source = sources.find((entry) => entry.indicator === indicator);
    if (!source) return;
    const id = ++request.current;
    // Typing fast asks once, for the last word.
    const wait = setTimeout(() => {
      Promise.resolve().then(() => source.search(query)).then((items) => { if (request.current === id) setFound(items); }, () => { if (request.current === id) setFound([]); });
    }, query ? RICH.searchDelay : 0);
    return () => clearTimeout(wait);
  }, [indicator, query, sources]);
  const suggestions = useMemo<ToolbarSuggestion[] | null>(
    () => (mention && found ? found.map(({ key, label, description, icon, leading }) => ({ key, label, description, icon, leading })) : null),
    [mention, found],
  );
  const pickMention = useEvent((key: string) => {
    const item = found?.find((entry) => entry.key === key);
    if (!item || !mention) return;
    run((input) => input.setMention(mention.indicator, item.text ?? `${mention.indicator}${item.label}`, item.attributes));
    setMention(null);
  });

  /* Images */
  const insertImage = useEvent(async (image: RichEditorImage): Promise<boolean> => {
    if (!image.src || !isSafeImageSource(image.src) || state?.image.isBlocking) return false;
    const room = Math.min(width || RICH.imageWidth, RICH.imageWidth);
    let ratio = image.aspectRatio && image.aspectRatio > 0 ? image.aspectRatio : 0, natural = room;
    if (!ratio) {
      const size = await new Promise<{ width: number; height: number } | null>((resolve) => Image.getSize(image.src, (w, h) => resolve({ width: w, height: h }), () => resolve(null)));
      if (size?.width && size.height) { ratio = size.width / size.height; natural = size.width; }
      else ratio = RICH.imageRatio;
    }
    const drawn = Math.round(Math.min(room, natural));
    if (!engine.current) return false;
    run((input) => input.setImage(image.src, drawn, Math.round(drawn / ratio)));
    return true;
  });
  const requestImage = useEvent(() => {
    void onRequestImage?.().then((image) => { if (image) void insertImage(image); }, () => {});
  });
  const pasteImages = useEvent((event: { nativeEvent: { images: RichPastedImage[] } }) => {
    void onPasteImages?.(event.nativeEvent.images).then(async (images) => {
      for (const image of images ?? []) if (image) await insertImage(image);
    }, () => {});
  });

  /* Links */
  const openLink = useEvent(() => {
    const at = detected.current, range = selection.current;
    if (state?.link.isActive && at?.url) setLink({ href: at.url, text: at.text, start: at.start, end: at.end, existing: true });
    else setLink({ href: "", text: range.text, start: range.start, end: range.end, existing: false });
  });
  const closeLink = useEvent((act?: (input: EnrichedTextInputInstance) => void) => {
    setLink(null);
    if (act) run(act);
    engine.current?.focus();
  });
  const insertLink = useEvent((href: string, words?: string): boolean => {
    if (!isSafeHref(href) || !engine.current) return false;
    const { start, end, text: selected } = selection.current;
    run((input) => input.setLink(start, end, words || selected || href, href));
    return true;
  });

  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasFocus = useRef(false);
  useEffect(() => () => { if (blurTimer.current) clearTimeout(blurTimer.current); }, []);
  const focus = useEvent(() => {
    if (blurTimer.current) { clearTimeout(blurTimer.current); blurTimer.current = null; }
    if (!hasFocus.current) { hasFocus.current = true; setFocused(true); onFocus?.(); }
  });
  const blur = useEvent(() => {
    // A press on the bar can take focus for a moment on web. Waiting keeps the bar from leaving and coming back.
    if (blurTimer.current) clearTimeout(blurTimer.current);
    blurTimer.current = setTimeout(() => { blurTimer.current = null; hasFocus.current = false; setFocused(false); setMention(null); onBlur?.(); if (wantsHtml) flush(); }, 80);
  });
  const hide = useEvent(() => { engine.current?.blur(); Keyboard.dismiss(); });

  useImperativeHandle(ref, () => ({
    focus: () => engine.current?.focus(),
    blur: () => hide(),
    getHTML: readHtml,
    setValue: (html) => {
      const found = richSupport(html);
      setSupport(found);
      kept.current = !found.supported && !allowLossyEditing ? html : null;
      warn(found);
      const next = colorsForTheme(sanitizeHtml((kept.current === null ? engineHtml : readableHtml)(html)), shown.current);
      engine.current?.setValue(next);
      // The engine reports the new text itself, but not when it is the same text with other formatting.
      text.current = htmlToText(next);
      setMetrics(richMetrics(text.current));
      touch();
    },
    clear: () => {
      const input = engine.current;
      if (!input) return;
      input.setValue("");
      kept.current = null;
      setSupport({ supported: true, lost: [] });
      // An empty document keeps the formats that were on for typing, and a sent message should not make the next one bold.
      clearFormatting(input, state);
      text.current = "";
      setMetrics(richMetrics(""));
      touch();
    },
    getText: () => richMetrics(text.current ?? htmlToText(initial)).text,
    getMetrics: () => richMetrics(text.current ?? htmlToText(initial)),
    setSelection: (start, end) => engine.current?.setSelection(start, end),
    toggle: (tool) => {
      if (tool === "clear") run((input) => clearFormatting(input, state));
      else buildTools({ theme, labels, tools: [tool], headingLevels: [], state, disabled: false, indicators: [], run, onLink: () => {} })[0]?.items.forEach((item) => { if (item.type === "action" && !item.disabled) item.onPress(); });
    },
    setHeading: (level) => run((input) => {
      const active = ALL_LEVELS.find((n) => state?.[`h${n}`].isActive);
      const target = level || active;
      if (target && level !== active) input[`toggleH${target}`]();
    }),
    insertImage: (image) => insertImage(image) ?? Promise.resolve(false),
    insertLink: (href, words) => insertLink(href, words) ?? false,
    insertMention: (sign, words, attributes) => run((input) => input.setMention(sign, words, attributes)),
    startMention: (sign) => run((input) => input.startMention(sign)),
  }), [hide, readHtml, touch, initial, run, state, theme, labels, insertImage, insertLink]);

  const placement = toolbarPlacement === "auto" ? (width >= RICH.topBarWidth ? "top" : "keyboard") : toolbarPlacement;
  const groups = useMemo(
    () => buildTools({ theme, labels, tools, headingLevels, state, disabled: !editable, indicators, run, onLink: openLink, onImage: onRequestImage ? requestImage : undefined }),
    [theme, labels, tools, headingLevels, state, editable, indicators, run, openLink, onRequestImage, requestImage],
  );

  const body = richBody(theme);
  const framed = variant === "field";
  const row = (body.lineHeight ?? 0) * (WEB ? 1 : fontScale);
  const over = maxLength !== undefined && metrics.characterCount > maxLength;
  const htmlStyle = useMemo(() => richHtmlStyle(theme, indicators), [theme, indicators]);
  const menu = useMemo(
    () => contextMenuItems?.map((item) => ({ text: item.text, visible: item.visible, onPress: ({ text: selected, selection: range }: { text: string; selection: { start: number; end: number } }) => item.onPress({ text: selected, selection: range }) })),
    [contextMenuItems],
  );
  const inputStyle = useMemo(() => ({
    color: field.disabled ? theme.color.textDisabled : body.color,
    fontSize: body.fontSize,
    lineHeight: body.lineHeight,
    ...(body.fontFamily ? { fontFamily: body.fontFamily } : null),
    minHeight: Math.round(row * minRows),
    ...(Number.isFinite(maxRows) ? { maxHeight: Math.round(row * Math.max(minRows, maxRows)) } : null),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [field.disabled, theme, row, minRows, maxRows]);

  const bar = toolbar && editable ? (
    <EditorToolbar
      open={placement === "top" || focused || link !== null}
      groups={groups}
      placement={placement}
      entry={link ? (
        <ToolbarLinkEntry
          href={link.href}
          text={link.text}
          existing={link.existing}
          labels={linkLabels}
          onApply={(href, words) => closeLink(isSafeHref(href) ? (input) => input.setLink(link.start, link.end, words || link.text || href, href) : undefined)}
          onRemove={() => closeLink((input) => input.removeLink(link.start, link.end))}
          onCancel={() => closeLink()}
        />
      ) : undefined}
      suggestions={suggestions}
      onSuggestion={pickMention}
      suggestionsEmpty={labels.noResults}
      onHide={placement === "keyboard" ? hide : undefined}
      onInsetChange={onToolbarInsetChange}
      labels={toolbarLabels}
    />
  ) : null;

  const name = field.accessibilityProps.accessibilityLabel ?? labels.editor;
  const input = (
    <EnrichedTextInput
      ref={engine}
      defaultValue={initial}
      editable={editable}
      autoFocus={autoFocus}
      placeholder={placeholder ?? labels.placeholder}
      placeholderTextColor={field.disabled ? theme.color.textDisabled : theme.color.textPlaceholder}
      cursorColor={theme.color.ring}
      selectionColor={richSelection(theme)}
      htmlStyle={htmlStyle}
      style={inputStyle}
      scrollEnabled={Number.isFinite(maxRows)}
      mentionIndicators={indicators}
      textShortcuts={markdownShortcuts ? SHORTCUTS : NO_SHORTCUTS}
      {...(autoLink ? null : { linkRegex: null })}
      submitBehavior={submitBehavior}
      returnKeyType={returnKeyType}
      autoCapitalize={autoCapitalize}
      autoCorrect={autoCorrect}
      contextMenuItems={menu}
      onFocus={focus}
      onBlur={blur}
      onChangeText={(event) => changeText(event.nativeEvent.value)}
      onChangeState={(event) => { setState(event.nativeEvent); touch(); }}
      onChangeSelection={(event) => { selection.current = event.nativeEvent; }}
      onLinkDetected={(event) => { detected.current = event.url ? event : null; }}
      onStartMention={(sign) => setMention({ indicator: sign, query: "" })}
      onChangeMention={(event) => setMention({ indicator: event.indicator, query: event.text })}
      onEndMention={() => setMention(null)}
      onSubmitEditing={(event) => onSubmit?.(richMetrics(event.nativeEvent.text).text)}
      {...(onPasteImages ? { onPasteImages: pasteImages } : null)}
      accessibilityLabel={name}
      accessibilityHint={field.accessibilityProps.accessibilityHint}
      accessibilityState={{ disabled: field.disabled }}
      aria-invalid={field.invalid || over || undefined}
      aria-required={field.required || undefined}
    />
  );
  const count = showCount || maxLength !== undefined
    ? maxLength !== undefined ? fill(labels.charactersOfMax, { count: metrics.characterCount, max: maxLength }) : fill(labels.words, { count: metrics.wordCount })
    : null;

  return (
    <View
      testID={testID}
      onLayout={(event: LayoutChangeEvent) => { const next = Math.round(event.nativeEvent.layout.width); if (next !== width) setWidth(next); }}
      // A browser's editable region takes no name from the engine, so the group around it carries it.
      {...(WEB ? { role: "group" as const, "aria-label": name, "aria-description": field.accessibilityProps.accessibilityHint, "aria-invalid": field.invalid || over || undefined, "aria-required": field.required || undefined, "aria-disabled": field.disabled || undefined } : null)}
      style={[
        framed ? [
          fieldFrameStyle(theme, { focused, disabled: field.disabled, readOnly: field.readOnly || locked, status: field.invalid || over ? "error" : undefined, radius: theme.radius.textarea }),
          { paddingHorizontal: theme.spacing.controlPaddingInline, paddingVertical: theme.space[2.5] },
        ] : null,
        { gap: theme.space[2] },
        field.disabled ? { opacity: theme.opacity.disabled } : null,
        style,
      ]}
    >
      {placement === "top" ? bar : null}
      {WEB ? <View style={WEB_FRAME}>{input}</View> : input}
      {count ? (
        <BaseText
          accessibilityLiveRegion={over ? "polite" : "none"}
          style={[theme.type("xs", "normal"), { color: over ? theme.color.dangerText : theme.color.textMuted, alignSelf: "flex-end" }]}
        >
          {count}
        </BaseText>
      ) : null}
      {placement === "top" ? null : bar}
    </View>
  );
}
