import { useCallback, useMemo, useState } from "react";
import { FlatList, Keyboard, Platform, StyleSheet, TextInput, View, type TextStyle } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, useDirection, useItemCorner, useTheme } from "@virtari-packages/native-core";
import { Flag } from "@virtari-packages/native-flag";
import { Icon } from "@virtari-packages/native-icons";
import { FieldFrame, Pressable } from "@virtari-packages/native-primitives";
import { Sheet, useSheetScroll } from "@virtari-packages/native-sheet";
import { useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { searchCountries, type CountryCode, type CountryEntry, type PhoneLocale } from "./countries";
import type { PhoneInputLabels } from "./labels";
import { normalizeDigits } from "./phone";
import { SHEET } from "./PhoneInput.tokens";

/** Keeps "+98" from turning into "98+" inside right-to-left text. */
export const leftToRight = (text: string) => `\u2066${text}\u2069`;

export interface CountrySheetProps {
  open: boolean;
  onClose: () => void;
  country: CountryCode;
  onSelect: (code: CountryCode) => void;
  items: readonly CountryEntry[];
  /** How many items at the start are the preferred ones. */
  pinned: number;
  locale: PhoneLocale;
  labels: PhoneInputLabels;
  triggerRef: { current: ViewRef | null };
}

/** The country list: a bottom sheet on a phone, a popover at the country button in a wider window. */
export function CountrySheet({ open, onClose, country, onSelect, items, pinned, locale, labels, triggerRef }: CountrySheetProps) {
  const theme = useTheme();
  const close = useEvent(() => {
    Keyboard.dismiss();
    onClose();
  });
  return (
    <Sheet open={open} onDismiss={close} title={labels.country} accessibilityLabel={labels.country} closeLabel={labels.close} tall triggerRef={triggerRef} layer={theme.layer.dropdown}>
      <CountryList country={country} onSelect={(code) => { onSelect(code); close(); }} items={items} pinned={pinned} locale={locale} labels={labels} />
    </Sheet>
  );
}

/* Its own component, so a search starts empty each time the sheet opens and is kept while the window turns. */
function CountryList({ country, onSelect, items, pinned, locale, labels }: Pick<CountrySheetProps, "country" | "onSelect" | "items" | "pinned" | "locale" | "labels">) {
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const scroll = useSheetScroll();
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const found = useMemo(() => searchCountries(items, normalizeDigits(query)), [items, query]);
  const divider = query ? 0 : pinned;
  const choose = useEvent(onSelect);

  const renderItem = useCallback(({ item, index }: { item: CountryEntry; index: number }) => (
    <CountryRow entry={item} name={item.names[locale]} selected={item.code === country} divided={divider > 0 && index === divider} onSelect={choose} />
  ), [locale, country, divider, choose]);
  const { lineHeight: _, ...font } = theme.type("base");
  const edge = theme.space[4];

  return (
    <>
      <View style={{ paddingHorizontal: edge, paddingBottom: theme.space[3] }}>
        <FieldFrame focused={searching}>
          <Icon icon={IconSearch} size="sm" color="muted" />
          <TextInput
            accessibilityLabel={labels.search}
            role="searchbox"
            placeholder={labels.search}
            placeholderTextColor={theme.color.textPlaceholder}
            selectionColor={theme.color.ring}
            keyboardAppearance={theme.isDark ? "dark" : "light"}
            autoCorrect={false}
            autoComplete="off"
            autoCapitalize="none"
            returnKeyType="search"
            enterKeyHint="search"
            inputMode="search"
            clearButtonMode="never"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => { if (query && found[0]) choose(found[0].code); }}
            onFocus={() => setSearching(true)}
            onBlur={() => setSearching(false)}
            style={[font, styles.input, webInput, { color: theme.color.text, textAlign: rtl ? "right" : "left" }]}
          />
          {query ? (
            <Pressable accessibilityRole="button" accessibilityLabel={labels.clearSearch} onPress={() => setQuery("")} scale="icon" radius={theme.radius.full}>
              <Icon icon={IconX} size="sm" color="muted" />
            </Pressable>
          ) : null}
        </FieldFrame>
      </View>
      <FlatList
        {...scroll}
        data={found}
        keyExtractor={(entry) => entry.code}
        renderItem={renderItem}
        accessibilityRole="radiogroup"
        accessibilityLabel={labels.country}
        initialNumToRender={14}
        style={styles.fill}
        contentContainerStyle={{ paddingHorizontal: theme.space[2], paddingBottom: theme.space[2] }}
        ListEmptyComponent={<BaseText accessibilityLiveRegion="polite" style={[theme.type("sm"), styles.empty, { color: theme.color.textMuted, padding: theme.space[6] }]}>{labels.empty}</BaseText>}
      />
    </>
  );
}

function CountryRow({ entry, name, selected, divided, onSelect }: { entry: CountryEntry; name: string; selected: boolean; divided: boolean; onSelect: (code: CountryCode) => void }) {
  const theme = useTheme();
  const radius = useItemCorner(theme.space[2], theme.radius.navItem);
  return (
    <>
      {divided ? <View style={{ height: 1, marginVertical: theme.space[2], marginHorizontal: theme.space[2], backgroundColor: theme.color.borderMuted }} /> : null}
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={`${name}, ${entry.dialCode}`}
        accessibilityState={{ checked: selected }}
        onPress={() => onSelect(entry.code)}
        radius={radius}
        ringInset
        style={({ pressed, hovered }) => [
          styles.row,
          { minHeight: theme.size.lg, paddingHorizontal: theme.space[2], paddingVertical: theme.space[2], gap: theme.space[3], backgroundColor: selected ? theme.color.primaryBg : pressed ? theme.color.pressed : hovered ? theme.color.hover : "transparent" },
        ]}
      >
        <Flag code={entry.code} size={SHEET.flag} />
        <BaseText style={[theme.type("base", selected ? "medium" : "normal"), styles.fill, { color: selected ? theme.color.primaryText : theme.color.text }]}>{name}</BaseText>
        <BaseText style={[theme.type("sm"), { color: selected ? theme.color.primaryText : theme.color.textMuted, fontVariant: ["tabular-nums"] }]}>{leftToRight(entry.dialCode)}</BaseText>
        <View style={styles.check}>{selected ? <Icon icon={IconCheck} size={18} color="primary" stroke={2.5} /> : null}</View>
      </Pressable>
    </>
  );
}

const webInput = (Platform.OS === "web" ? { outlineStyle: "none" } : null) as unknown as TextStyle | null;
const styles = StyleSheet.create({
  fill: { flex: 1 },
  input: { flex: 1, minWidth: 0, alignSelf: "stretch", paddingVertical: 0 },
  row: { flexDirection: "row", alignItems: "center" },
  check: { width: 18 },
  empty: { textAlign: "center" },
});
