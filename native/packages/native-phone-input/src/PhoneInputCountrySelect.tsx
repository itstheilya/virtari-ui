import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, StyleSheet, Text as RNText, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import { BaseText, useFieldControl, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { fadeTo, springTo, type ViewRef } from "@virtari-packages/native-utils";
import { CountrySheet, leftToRight } from "./CountrySheet";
import { countriesByCode, flagEmoji, orderedCountries, type CountryCode, type CountryEntry, type PhoneLocale } from "./countries";
import { LABELS, type PhoneInputLabels } from "./labels";
import { PHONE_INPUT_SIZES, editSize, type PhoneInputSize } from "./PhoneInput.tokens";

export interface PhoneInputCountrySelectProps {
  country: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  size?: PhoneInputSize;
  /** Pinned to the top of the list. */
  preferredCountries?: CountryCode[];
  /** Leaves only these in the list. */
  allowedCountries?: CountryCode[];
  /** Language of the country names and the built-in words. */
  locale?: PhoneLocale;
  labels?: Partial<PhoneInputLabels>;
  searchPlaceholder?: string;
  disabled?: boolean;
  /** Draws the button's content yourself. */
  renderTrigger?: (entry: CountryEntry, open: boolean) => ReactNode;
  /** What the number is for, read before the country. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** The country button and its searchable sheet. `PhoneInput` has one; it also works alone. */
export function PhoneInputCountrySelect({
  country, onCountryChange, size = "md", preferredCountries, allowedCountries, locale = "en", labels, searchPlaceholder, disabled: ownDisabled, renderTrigger, label, style,
}: PhoneInputCountrySelectProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const { disabled, readOnly, accessibilityProps } = useFieldControl({ disabled: ownDisabled });
  const locked = disabled || readOnly;
  const [open, setOpen] = useState(false);
  const trigger = useRef<ViewRef>(null);
  const words = { ...LABELS[locale], ...labels, ...(searchPlaceholder ? { search: searchPlaceholder } : null) };
  const { list, pinned } = useMemo(() => orderedCountries(locale, preferredCountries, allowedCountries), [locale, preferredCountries, allowedCountries]);
  const entry = countriesByCode[country]!;
  const metrics = PHONE_INPUT_SIZES[size];
  const prefix = label ?? accessibilityProps.accessibilityLabel;

  // The first country is simply there. Every later one lands in its place.
  const land = useSharedValue(1), show = useSharedValue(1);
  const before = useRef(country);
  useEffect(() => {
    if (before.current === country) return;
    before.current = country;
    AccessibilityInfo.announceForAccessibility(`${entry.names[locale]}, ${entry.dialCode}`);
    if (reduced) return;
    land.value = 0;
    show.value = 0;
    land.value = springTo(1, "press");
    show.value = fadeTo(1, 140, "out");
  }, [country, entry, locale, reduced, land, show]);
  const landing = useAnimatedStyle(() => ({ opacity: show.value, transform: [{ translateY: (1 - land.value) * 6 }, { scale: 0.8 + 0.2 * land.value }] }));

  const turn = useSharedValue(0);
  useEffect(() => { turn.value = springTo(open ? 180 : 0, "slide", reduced); }, [open, reduced, turn]);
  const turning = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));

  return (
    <>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel={`${prefix ? `${prefix}, ` : ""}${words.country}: ${entry.names[locale]}, ${entry.dialCode}`}
        accessibilityState={{ expanded: open }}
        disabled={locked}
        onPress={() => setOpen(true)}
        ringInset
        radius={theme.radius.input}
        style={({ pressed, hovered }) => [
          styles.trigger,
          { minHeight: theme.size[size] - 2, gap: theme.space[1.5], paddingStart: theme.space[metrics.padding], paddingEnd: theme.space[2], backgroundColor: pressed ? theme.color.pressed : hovered || open ? theme.color.hover : "transparent" },
          style,
        ]}
      >
        {renderTrigger ? renderTrigger(entry, open) : (
          <>
            <Animated.View style={[styles.trigger, { gap: theme.space[1.5] }, landing]}>
              <RNText aria-hidden style={{ fontSize: metrics.flag, lineHeight: metrics.flag * 1.25, opacity: disabled ? theme.opacity.disabled : 1 }}>{flagEmoji(country)}</RNText>
              <BaseText style={[theme.type(editSize(theme, metrics.text), "medium"), { color: disabled ? theme.color.textDisabled : theme.color.textMuted, fontVariant: ["tabular-nums"] }]}>{leftToRight(entry.dialCode)}</BaseText>
            </Animated.View>
            {readOnly ? null : <Animated.View style={turning}><Icon icon={IconChevronDown} size={metrics.chevron} color={disabled ? "disabled" : "muted"} stroke={2} /></Animated.View>}
          </>
        )}
      </Pressable>
      <CountrySheet
        open={open}
        onClose={() => setOpen(false)}
        country={country}
        onSelect={onCountryChange}
        items={list}
        pinned={pinned}
        locale={locale}
        labels={words}
        triggerRef={trigger}
      />
    </>
  );
}

const styles = StyleSheet.create({ trigger: { flexDirection: "row", alignItems: "center" } });
