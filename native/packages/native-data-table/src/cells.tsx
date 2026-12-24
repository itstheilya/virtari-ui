import type { ReactNode } from "react";
import { Linking, StyleSheet, View } from "react-native";
import IconDots from "@tabler/icons-react-native/IconDots";
import { ContentStyleContext, controlText, useContentStyle, useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { Text, type TextProps } from "@virtari-packages/native-text";
import { useRowSettings } from "./context";
import { statusColors, type StatusTone } from "./DataTable.tokens";
import { Popup } from "./Popup";

const NONE = "—";
/** Cells take the text size of the table. */
const useCellText = () => useContentStyle().text;

export interface TextCellProps extends TextProps {}
export function TextCell({ style, ...props }: TextCellProps) {
  return <Text numberOfLines={1} {...props} style={[useCellText(), style]} />;
}

export type NumberFormat = "integer" | "decimal" | "currency" | "percent" | "compact" | ((value: number) => string);
export interface NumberCellProps { value: number | string | null | undefined; format?: NumberFormat; currency?: string; locale?: string; fractionDigits?: number }

const numberFormats = new Map<string, Intl.NumberFormat>();
/** Making a formatter is slow on Hermes, so each is made once. */
function numberFormat(locale: string | undefined, options: Intl.NumberFormatOptions) {
  const key = `${locale}${JSON.stringify(options)}`;
  let known = numberFormats.get(key);
  if (!known) numberFormats.set(key, (known = new Intl.NumberFormat(locale, options)));
  return known;
}

/** A formatted number. Set `numeric` on the column to align it to the end. */
export function NumberCell({ value, format = "decimal", currency = "USD", locale, fractionDigits }: NumberCellProps) {
  const text = useCellText();
  const number = value == null || value === "" ? NaN : Number(value);
  const digits = fractionDigits === undefined ? null : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits };
  const shown = Number.isNaN(number) ? NONE : typeof format === "function" ? format(number) : numberFormat(locale, {
    integer: { maximumFractionDigits: 0 },
    decimal: { maximumFractionDigits: 2, ...digits },
    currency: { style: "currency", currency, ...digits },
    percent: { style: "percent", maximumFractionDigits: 1, ...digits },
    compact: { notation: "compact" },
  }[format] as Intl.NumberFormatOptions).format(number);
  return <Text numberOfLines={1} style={[text, styles.figures]}>{shown}</Text>;
}

export type DateFormat = "short" | "medium" | "long" | ((date: Date) => string);
export interface DateCellProps { value: Date | string | number | null | undefined; format?: DateFormat; locale?: string }
const dateFormats = new Map<string, Intl.DateTimeFormat>();
export function DateCell({ value, format = "medium", locale }: DateCellProps) {
  const text = useCellText();
  const date = value == null || value === "" ? null : new Date(value);
  let shown = NONE;
  if (date && !Number.isNaN(date.getTime())) {
    if (typeof format === "function") shown = format(date);
    else {
      const key = `${locale}-${format}`;
      let known = dateFormats.get(key);
      if (!known) dateFormats.set(key, (known = new Intl.DateTimeFormat(locale, { dateStyle: format })));
      shown = known.format(date);
    }
  }
  return <Text numberOfLines={1} style={[text, styles.figures]}>{shown}</Text>;
}

export interface StatusBadgeCellProps { tone: StatusTone; label: string; withDot?: boolean; variant?: "pill" | "text" }
/** The words carry the status. Color and dot only repeat it. */
export function StatusBadgeCell({ tone, label, withDot = true, variant = "pill" }: StatusBadgeCellProps) {
  const theme = useTheme();
  const { ink, tint } = statusColors(theme, tone);
  return (
    <View style={[styles.badge, { gap: theme.space[1.5], borderRadius: theme.radius.badge }, variant === "pill" ? { backgroundColor: tint, paddingHorizontal: theme.space[2.5], paddingVertical: theme.space[0.5] } : null]}>
      {withDot ? <View style={[styles.dot, { backgroundColor: ink }]} /> : null}
      <Text size="1" weight="medium" numberOfLines={1} style={{ color: ink, flexShrink: 1 }}>{label}</Text>
    </View>
  );
}

export interface AvatarCellProps {
  /** Your avatar, or one or two letters for a plain round one. */
  avatar?: ReactNode;
  fallback?: string;
  primary: ReactNode;
  secondary?: ReactNode;
}
/** A picture with a name and a second line. */
export function AvatarCell({ avatar, fallback, primary, secondary }: AvatarCellProps) {
  const theme = useTheme();
  const text = useCellText();
  return (
    <View style={[styles.avatarRow, { gap: theme.space[2.5] }]}>
      {avatar ?? (fallback ? (
        <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[styles.avatar, { backgroundColor: theme.color.primaryBg }]}>
          <Text size="1" weight="semibold" maxFontSizeMultiplier={1.2} style={{ color: theme.color.primaryText }}>{fallback}</Text>
        </View>
      ) : null)}
      <View style={styles.shrink}>
        <ContentStyleContext.Provider value={{ color: theme.color.text, text: [text, theme.type("sm", "medium")] }}>{controlText(primary, { numberOfLines: 1 })}</ContentStyleContext.Provider>
        <ContentStyleContext.Provider value={{ color: theme.color.textMuted, text: theme.type("xs") }}>{controlText(secondary, { numberOfLines: 1 })}</ContentStyleContext.Provider>
      </View>
    </View>
  );
}

export interface LinkCellProps { href?: string; onPress?: () => void; children: ReactNode }
export function LinkCell({ href, onPress, children }: LinkCellProps) {
  const theme = useTheme();
  const text = useCellText();
  return (
    <Pressable accessibilityRole="link" onPress={onPress ?? (() => { if (href) void Linking.openURL(href).catch(() => {}); })} radius={theme.radius.xs} style={styles.shrink}>
      <ContentStyleContext.Provider value={{ color: theme.color.textLink, text: [text, styles.link] }}>{controlText(children, { numberOfLines: 1 })}</ContentStyleContext.Provider>
    </Pressable>
  );
}

export interface ActionItem { id: string; label: string; icon?: IconComponent; onSelect?: () => void; disabled?: boolean; tone?: "default" | "danger" }
export interface ActionsCellProps { items: ActionItem[]; /** Names the button. Default is `labels.rowActions`. */ accessibilityLabel?: string }
/** A button with the row's actions in a menu. */
export function ActionsCell({ items, accessibilityLabel }: ActionsCellProps) {
  const { labels } = useRowSettings();
  const label = accessibilityLabel ?? labels.rowActions;
  return (
    <Popup label={label} align="end" items={items.map(({ id, label: name, icon, onSelect, disabled, tone }) => ({ id, label: name, icon, disabled, danger: tone === "danger", onPress: () => onSelect?.() }))}>
      {(trigger) => <Button {...trigger} size="2xs" variant="ghost" color="contrast" accessibilityLabel={label}><Icon icon={IconDots} /></Button>}
    </Popup>
  );
}

const styles = StyleSheet.create({
  figures: { fontVariant: ["tabular-nums"] },
  badge: { flexDirection: "row", alignItems: "center", maxWidth: "100%" },
  dot: { width: 6, height: 6, borderRadius: 3 },
  avatarRow: { flexDirection: "row", alignItems: "center", maxWidth: "100%" },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  shrink: { flexShrink: 1 },
  link: { textDecorationLine: "underline" },
});
