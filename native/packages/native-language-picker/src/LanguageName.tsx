import { View, type StyleProp, type ViewStyle } from "react-native";
import IconWorld from "@tabler/icons-react-native/IconWorld";
import { BaseText, useContentStyle, useTheme, type TextSize } from "@virtari-packages/native-core";
import { Flag, type CountryCode } from "@virtari-packages/native-flag";
import { Icon } from "@virtari-packages/native-icons";
import { resolveLanguage, type LanguageEntry } from "./languages";
import { LABEL, OPTION } from "./LanguagePicker.tokens";

export type UiLocale = "en" | "fa" | "ar";

function LanguageMark({ flag, size }: { flag: CountryCode | null; size: number }) {
  if (flag) return <Flag code={flag} size={size} />;
  return <View style={{ width: size, alignItems: "center" }}><Icon icon={IconWorld} size={Math.round(size * 0.85)} color="muted" /></View>;
}

export interface LanguageNameProps {
  entry: LanguageEntry;
  uiLocale?: UiLocale;
  look: { flag: number; name: TextSize; native: TextSize | null };
  /** Gives one-line rows the height of two-line ones. */
  even?: boolean;
  hideFlag?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Flag, name, and the name in its own script when that differs. */
export function LanguageName({ entry, uiLocale = "en", look, even = false, hideFlag = false, style }: LanguageNameProps) {
  const theme = useTheme();
  const name = theme.type(look.name, "medium", "snug"), native = look.native ? theme.type(look.native, "normal", "snug") : null;
  const muted = useContentStyle().color === theme.color.textDisabled ? theme.color.textDisabled : theme.color.textMuted;
  const primary = entry.names[uiLocale];
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: theme.space[2.5], flexShrink: 1 }, style]}>
      {hideFlag ? null : <LanguageMark flag={entry.flag} size={look.flag} />}
      <View style={{ flexShrink: 1, justifyContent: "center", alignItems: "flex-start", minHeight: even && native ? name.lineHeight + native.lineHeight : undefined }}>
        <BaseText numberOfLines={1} style={name}>{primary}</BaseText>
        {native && entry.native !== primary ? <BaseText numberOfLines={1} style={[native, { color: muted }]}>{entry.native}</BaseText> : null}
      </View>
    </View>
  );
}

export interface LanguagePickerOptionProps {
  entry: LanguageEntry;
  /** The name in its own script, below. Default true. */
  showNative?: boolean;
  uiLocale?: UiLocale;
}
/** One row of the list, for a list of your own. */
export function LanguagePickerOption({ entry, showNative = true, uiLocale }: LanguagePickerOptionProps) {
  return <LanguageName entry={entry} uiLocale={uiLocale} look={showNative ? OPTION : { ...OPTION, native: null }} even />;
}

export interface LanguageLabelProps {
  /** BCP 47 tag, such as `en`, `fa-IR` or `zh-Hant`. */
  locale: string;
  /** Adds the name in its own script as a second line. */
  showNative?: boolean;
  hideFlag?: boolean;
  uiLocale?: UiLocale;
  style?: StyleProp<ViewStyle>;
}
/** The current language, for headers and settings rows. An unknown tag is shown as it is. */
export function LanguageLabel({ locale, showNative = false, hideFlag, uiLocale, style }: LanguageLabelProps) {
  const theme = useTheme();
  const entry = resolveLanguage(locale);
  if (!entry) return <View style={style}><BaseText style={theme.type("sm", "medium", "snug")}>{locale}</BaseText></View>;
  return <LanguageName entry={entry} uiLocale={uiLocale} look={showNative ? LABEL.two : LABEL.one} hideFlag={hideFlag} style={style} />;
}
