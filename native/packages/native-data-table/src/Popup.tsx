import { useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import { Surface, innerRadius, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Overlay, Pressable, useAnchor, usePresence, type AnchorAlign, type AnchorBox } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import type { ViewRef } from "@virtari-packages/native-utils";

export interface PopupItem {
  id: string;
  label: string;
  icon?: IconComponent;
  /** Undefined for a plain action. */
  checked?: boolean;
  /** Shown at the end of the row, in place of the check. */
  mark?: ReactNode;
  /** Spoken with the label, for what `mark` shows. */
  state?: string;
  danger?: boolean;
  disabled?: boolean;
  /** Leaves the menu open, for lists where several are chosen. */
  stay?: boolean;
  onPress: () => void;
}

export interface PopupProps {
  /** Spoken name of the menu. */
  label: string;
  items: PopupItem[];
  align?: AnchorAlign;
  /** Opens at this point instead of a trigger. */
  point?: AnchorBox | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The control that opens it. */
  children?: (trigger: { ref: { current: ViewRef | null }; onPress: () => void; accessibilityState: { expanded: boolean } }) => ReactNode;
}

/** The small menu behind the column list, filters, sort list, page size and row actions. */
export function Popup({ label, items, align = "start", point, open: given, onOpenChange, children }: PopupProps) {
  const theme = useTheme();
  const [own, setOwn] = useState(false);
  const open = given ?? own;
  const setOpen = (next: boolean) => { setOwn(next); onOpenChange?.(next); };
  const anchor = useAnchor({ open, align, point });
  const presence = usePresence(open, { ready: anchor.ready });
  const move = useAnimatedStyle(() => ({ opacity: presence.opacity.value, transform: [{ scale: 0.88 + 0.12 * presence.progress.value }] }));
  return (
    <>
      {children?.({ ref: anchor.triggerRef, onPress: () => setOpen(!open), accessibilityState: { expanded: open } })}
      {presence.mounted ? (
        <Overlay open={open} onDismiss={() => setOpen(false)} modal layer={theme.layer.dropdown} triggerRef={anchor.triggerRef}>
          <Animated.View onLayout={anchor.onContentLayout} style={[anchor.style, move]}>
            <Surface role="overlay" radius={theme.radius.selectContent} accessibilityLabel={label} style={styles.panel}>
              <ScrollView role="menu" aria-label={label} bounces={false} style={styles.scroll} contentContainerStyle={{ padding: theme.space[1] }}>
                {items.map((item) => (
                  <Pressable
                    key={item.id}
                    role={item.checked === undefined ? "menuitem" : undefined}
                    accessibilityRole={item.checked === undefined ? "menuitem" : "checkbox"}
                    accessibilityState={item.checked === undefined ? undefined : { checked: item.checked }}
                    accessibilityLabel={item.state ? `${item.label}, ${item.state}` : item.label}
                    disabled={item.disabled}
                    onPress={() => { if (!item.stay) setOpen(false); item.onPress(); }}
                    radius={innerRadius(theme.radius.selectContent, theme.space[1])}
                    ringInset
                    style={({ pressed, hovered }) => [
                      styles.item,
                      { minHeight: theme.size.md, paddingHorizontal: theme.space[3], paddingVertical: theme.space[2], gap: theme.spacing.slotGap },
                      pressed || hovered ? { backgroundColor: theme.palette.neutral.a4 } : null,
                      item.disabled ? { opacity: theme.opacity.disabled } : null,
                    ]}
                  >
                    {item.icon ? <Icon icon={item.icon} size="sm" color={item.danger ? "danger" : "default"} /> : null}
                    <Text size="2" tone={item.danger ? "danger" : "default"} style={styles.label}>{item.label}</Text>
                    <View style={styles.mark}>{item.mark ?? (item.checked ? <Icon icon={IconCheck} size="sm" color="primary" stroke={2.25} /> : null)}</View>
                  </Pressable>
                ))}
              </ScrollView>
            </Surface>
          </Animated.View>
        </Overlay>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  panel: { minWidth: 184, maxWidth: 320, flexShrink: 1 },
  scroll: { maxHeight: 360, flexGrow: 0 },
  item: { flexDirection: "row", alignItems: "center" },
  label: { flex: 1 },
  mark: { width: 16, alignItems: "center" },
});
