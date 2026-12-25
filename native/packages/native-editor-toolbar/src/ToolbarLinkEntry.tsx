import { useRef, useState } from "react";
import { AccessibilityInfo, Platform, TextInput, View, type TextInputProps } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconUnlink from "@tabler/icons-react-native/IconUnlink";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, ContentStyleContext, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { fieldFrameStyle, Pressable } from "@virtari-packages/native-primitives";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { TOOLBAR } from "./EditorToolbar.tokens";
import { TOOLBAR_LINK_LABELS, type ToolbarLinkLabels } from "./labels";

export interface ToolbarLinkEntryProps {
  href: string;
  /** The words the link covers. Give it to let people edit them in a second field. */
  text?: string;
  /** The selection already is a link: offers Remove. */
  existing: boolean;
  onApply: (href: string, text?: string) => void;
  onRemove: () => void;
  onCancel: () => void;
  labels?: Partial<ToolbarLinkLabels>;
}

/** Schemes that run code or read local data when a link is opened. */
const UNSAFE = /^(javascript|data|vbscript|blob|file|about):/i;
const KNOWN = /^(https?|mailto|tel|sms|ftp):/i;

/**
 * A usable address, or null. `example.com` becomes `https://example.com`, a bare
 * mail address gets `mailto:`, and `javascript:` and `data:` are refused.
 */
export function normalizeHref(value: string): string | null {
  // Browsers ignore tabs, line breaks and control characters inside a scheme, so `java\tscript:` is checked without them.
  // eslint-disable-next-line no-control-regex
  const href = value.replace(/[\u0000-\u001f\u007f]/g, "").trim().replace(/\s/g, "%20");
  if (!href || UNSAFE.test(href)) return null;
  if (KNOWN.test(href)) return /^[a-z]+:\/*$/i.test(href) ? null : href;
  if (href.startsWith("//")) return href.length > 2 ? `https:${href}` : null;
  if (/^[/#?]/.test(href)) return href;
  const scheme = /^([a-z][a-z\d+.-]*):(.*)$/i.exec(href);
  // `example.com:8080` and `localhost:3000` have a port, not a scheme. An app's own `myapp://` is kept.
  if (scheme && !scheme[1]!.includes(".") && !/^\d+([/?#]|$)/.test(scheme[2]!)) return scheme[2]!.startsWith("//") && scheme[2]!.length > 2 ? href : null;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(href)) return `mailto:${href}`;
  return /^(localhost|[^\s/?#]+\.[^\s/?#.]+)([:/?#]|$)/i.test(href) ? `https://${href}` : null;
}

function RowButton({ icon, label, onPress, disabled, tone }: { icon: IconComponent; label: string; onPress: () => void; disabled?: boolean; tone?: string }) {
  const theme = useTheme();
  const ink = tone ?? theme.color.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      scale="icon"
      light={ink}
      radius={theme.radius.control}
      ringInset
      style={({ pressed, hovered }) => ({
        width: theme.size.sm, height: theme.size.sm, alignItems: "center", justifyContent: "center",
        backgroundColor: pressed || hovered ? theme.color.surfaceHover : "transparent", opacity: disabled ? theme.opacity.disabled : 1,
      })}
    >
      <ContentStyleContext.Provider value={{ color: ink, iconSize: TOOLBAR.icon }}><Icon icon={icon} /></ContentStyleContext.Provider>
    </Pressable>
  );
}

/** The link row for `entry`: an address field, an optional field for the words, and apply, remove and cancel. */
export function ToolbarLinkEntry({ href: initialHref, text: initialText, existing, onApply, onRemove, onCancel, labels: ownLabels }: ToolbarLinkEntryProps) {
  const theme = useTheme();
  const labels = { ...TOOLBAR_LINK_LABELS, ...ownLabels };
  const [href, setHref] = useState(initialHref);
  const [text, setText] = useState(initialText ?? "");
  const [invalid, setInvalid] = useState(false);
  const [focused, setFocused] = useState<"href" | "text" | null>(null);
  const [width, setWidth] = useState(0);
  const words = useRef<TextInputRef>(null);
  const withText = initialText !== undefined;

  const apply = () => {
    const address = normalizeHref(href);
    if (!address) {
      setInvalid(true);
      if (Platform.OS !== "web") AccessibilityInfo.announceForAccessibility(labels.invalid);
      return;
    }
    onApply(address, withText ? text : undefined);
  };
  const field = (name: "href" | "text", status?: "error"): TextInputProps["style"] => [
    theme.type("base"),
    // `minWidth: 0` lets a field shrink below its placeholder on web.
    { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, minHeight: theme.size.sm, paddingVertical: theme.space[1.5], paddingHorizontal: theme.space[3], color: theme.color.text },
    fieldFrameStyle(theme, { focused: focused === name, status }),
    Platform.OS === "android" ? { includeFontPadding: false, textAlignVertical: "center" } : null,
  ];
  const side = withText && width >= TOOLBAR.linkWide;

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ flex: 1, gap: theme.space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space[1] }}>
        <View style={{ flex: 1, flexDirection: side ? "row" : "column", gap: theme.space[1.5] }}>
          <TextInput
            autoFocus
            value={href}
            onChangeText={(next) => { setHref(next); setInvalid(false); }}
            onSubmitEditing={() => { if (withText && !text) words.current?.focus(); else apply(); }}
            onFocus={() => setFocused("href")}
            onBlur={() => setFocused(null)}
            placeholder="https://"
            placeholderTextColor={theme.color.textPlaceholder}
            accessibilityLabel={labels.address}
            aria-invalid={invalid || undefined}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            autoComplete="url"
            textContentType="URL"
            keyboardType="url"
            inputMode="url"
            returnKeyType={withText && !text ? "next" : "done"}
            submitBehavior="submit"
            selectTextOnFocus={existing}
            style={field("href", invalid ? "error" : undefined)}
          />
          {withText ? (
            <TextInput
              ref={words}
              value={text}
              onChangeText={setText}
              onSubmitEditing={apply}
              onFocus={() => setFocused("text")}
              onBlur={() => setFocused(null)}
              placeholder={labels.text}
              placeholderTextColor={theme.color.textPlaceholder}
              accessibilityLabel={labels.text}
              autoCapitalize="sentences"
              autoComplete="off"
              textContentType="none"
              returnKeyType="done"
              submitBehavior="submit"
              style={field("text")}
            />
          ) : null}
        </View>
        <RowButton icon={IconCheck} label={labels.apply} onPress={apply} disabled={!href.trim()} tone={theme.color.primaryText} />
        {existing ? <RowButton icon={IconUnlink} label={labels.remove} onPress={onRemove} /> : null}
        <RowButton icon={IconX} label={labels.cancel} onPress={onCancel} />
      </View>
      {invalid ? <BaseText accessibilityLiveRegion="polite" role="alert" style={[theme.type("xs"), { color: theme.color.dangerText, paddingHorizontal: theme.space[3] }]}>{labels.invalid}</BaseText> : null}
    </View>
  );
}
