import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Keyboard, Platform, StyleSheet, Text as RNText, TextInput, View, useWindowDimensions, type TextStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, Surface, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Flag } from "@virtari-packages/native-flag";
import { Icon } from "@virtari-packages/native-icons";
import { FieldFrame, Overlay, Pressable, usePresence } from "@virtari-packages/native-primitives";
import { rubberBand, springTo, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { Heading } from "@virtari-packages/native-text";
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

export function CountrySheet(props: CountrySheetProps) {
  const presence = usePresence(props.open, { spring: "glide", exit: SHEET.exit });
  return presence.mounted ? <Sheet {...props} presence={presence} /> : null;
}

function Sheet({ open, onClose, country, onSelect, items, pinned, locale, labels, triggerRef, presence }: CountrySheetProps & { presence: ReturnType<typeof usePresence> }) {
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const height = Math.round(useWindowDimensions().height * SHEET.height);
  const keyboard = useKeyboardHeight();
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const found = useMemo(() => searchCountries(items, normalizeDigits(query)), [items, query]);
  const divider = query ? 0 : pinned;

  const pulled = useSharedValue(0);
  const close = useEvent(() => {
    Keyboard.dismiss();
    onClose();
  });
  const choose = useEvent((code: CountryCode) => {
    onSelect(code);
    close();
  });
  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    onUpdate: (event) => {
      pulled.value = event.translationY > 0 ? event.translationY : rubberBand(event.translationY, SHEET.pull);
    },
    onDeactivate: (event) => {
      if (event.translationY > height * SHEET.closeAt || event.velocityY > SHEET.flick) scheduleOnRN(close);
      else pulled.value = springTo(0, "settle", reduced, event.velocityY);
    },
  });
  const { progress, opacity } = presence;
  const slide = useAnimatedStyle(() => ({
    opacity: reduced ? opacity.value : 1,
    transform: [{ translateY: (reduced ? 0 : (1 - progress.value) * height) + pulled.value }],
  }));

  const renderItem = useCallback(({ item, index }: { item: CountryEntry; index: number }) => (
    <CountryRow entry={item} name={item.names[locale]} selected={item.code === country} divided={divider > 0 && index === divider} onSelect={choose} />
  ), [locale, country, divider, choose]);
  const { lineHeight: _, ...font } = theme.type("base");
  const edge = theme.space[4];

  return (
    <Overlay open={open} onDismiss={close} modal scrim={opacity} layer={theme.layer.dropdown} triggerRef={triggerRef} style={styles.place}>
      <Animated.View
        role="dialog"
        aria-label={labels.country}
        accessibilityLabel={labels.country}
        onAccessibilityEscape={close}
        style={[{ height: height + SHEET.spill, marginBottom: -SHEET.spill, width: "100%", maxWidth: theme.layout.surfaceWidthMd }, slide]}
      >
        {/* A tall sheet full of text takes the thicker content glass in liquid glass, where muted text stays readable. */}
        <Surface
          role={theme.surfaceStyle === "liquid-glass" ? "surface" : "overlay"}
          radius={[theme.radius["2xl"], theme.radius["2xl"], 0, 0]}
          accessibilityViewIsModal
          style={styles.sheet}
        >
          <GestureDetector gesture={pan} touchAction="none">
            <View collapsable={false}>
              <View aria-hidden style={[styles.grabber, { backgroundColor: theme.color.borderInteractive, marginTop: theme.space[2] }]} />
              <View style={[styles.header, { paddingStart: edge, paddingEnd: theme.space[2] }]}>
                <Heading level={2} size="4" style={styles.fill}>{labels.country}</Heading>
                <Pressable accessibilityRole="button" accessibilityLabel={labels.close} onPress={close} scale="icon" light radius={theme.radius.full} style={[styles.square, { width: theme.targetMin, height: theme.targetMin }]}>
                  <Icon icon={IconX} color="muted" />
                </Pressable>
              </View>
            </View>
          </GestureDetector>
          <View style={{ paddingHorizontal: edge, paddingBottom: theme.space[3] }}>
            <FieldFrame focused={searching}>
              <Icon icon={IconSearch} size="sm" color="muted" />
              <TextInput
                accessibilityLabel={labels.search}
                placeholder={labels.search}
                placeholderTextColor={theme.color.textPlaceholder}
                selectionColor={theme.color.ring}
                keyboardAppearance={theme.isDark ? "dark" : "light"}
                autoCorrect={false}
                autoComplete="off"
                autoCapitalize="none"
                returnKeyType="search"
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
            data={found}
            keyExtractor={(entry) => entry.code}
            renderItem={renderItem}
            accessibilityRole="radiogroup"
            accessibilityLabel={labels.country}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            initialNumToRender={14}
            style={styles.fill}
            contentContainerStyle={{ paddingHorizontal: theme.space[2], paddingBottom: SHEET.spill + Math.max(insets.bottom, keyboard) + theme.space[2] }}
            ListEmptyComponent={<BaseText accessibilityLiveRegion="polite" style={[theme.type("sm"), styles.empty, { color: theme.color.textMuted, padding: theme.space[6] }]}>{labels.empty}</BaseText>}
          />
        </Surface>
      </Animated.View>
    </Overlay>
  );
}

function CountryRow({ entry, name, selected, divided, onSelect }: { entry: CountryEntry; name: string; selected: boolean; divided: boolean; onSelect: (code: CountryCode) => void }) {
  const theme = useTheme();
  return (
    <>
      {divided ? <View style={{ height: 1, marginVertical: theme.space[2], marginHorizontal: theme.space[2], backgroundColor: theme.color.borderMuted }} /> : null}
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={`${name}, ${entry.dialCode}`}
        accessibilityState={{ checked: selected }}
        onPress={() => onSelect(entry.code)}
        radius={theme.radius.element}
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

/** The list keeps its end above the keyboard. */
function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS === "web") return;
    const ios = Platform.OS === "ios";
    const show = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", (event) => setHeight(event.endCoordinates.height));
    const hide = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => setHeight(0));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return height;
}

const webInput = (Platform.OS === "web" ? { outlineStyle: "none" } : null) as unknown as TextStyle | null;
const styles = StyleSheet.create({
  place: { justifyContent: "flex-end", alignItems: "center" },
  sheet: { flex: 1 },
  fill: { flex: 1 },
  grabber: { alignSelf: "center", width: SHEET.grabber.width, height: SHEET.grabber.height, borderRadius: SHEET.grabber.height / 2, opacity: 0.6 },
  header: { flexDirection: "row", alignItems: "center", minHeight: 56 },
  square: { alignItems: "center", justifyContent: "center" },
  input: { flex: 1, minWidth: 0, alignSelf: "stretch", paddingVertical: 0 },
  row: { flexDirection: "row", alignItems: "center" },
  check: { width: 18 },
  empty: { textAlign: "center" },
});
