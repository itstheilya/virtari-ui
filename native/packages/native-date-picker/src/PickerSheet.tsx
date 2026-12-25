import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Sheet } from "@virtari-packages/native-primitives";
import type { ViewRef } from "@virtari-packages/native-utils";
import { CALENDAR } from "./DatePicker.tokens";
import { LocaleView, type DateLocale } from "./i18n";

export interface PickerSheetProps {
  open: boolean;
  /** Back, Escape, a tap outside and a pull down all call this. */
  onDismiss: () => void;
  title: ReactNode;
  at: DateLocale;
  footer?: ReactNode;
  triggerRef?: { current: ViewRef | null };
  children: ReactNode;
}

/** What every picker opens in: a bottom sheet on a phone, a popover at the field in a wider window. The content scrolls and the actions stay in reach. */
export function PickerSheet({ open, onDismiss, title, at, footer, triggerRef, children }: PickerSheetProps) {
  const theme = useTheme();
  const gutter = theme.space[4];
  // A calendar is never wider than this, so neither is what holds it.
  const widest = 7 * CALENDAR.maxColumn;
  return (
    <Sheet
      open={open}
      onDismiss={onDismiss}
      title={title}
      triggerRef={triggerRef}
      layer={theme.layer.modal}
      scroll
      width={widest + 2 * gutter}
      contentStyle={{ paddingHorizontal: gutter, paddingBottom: theme.space[2] }}
      footer={footer ? <LocaleView at={at}>{footer}</LocaleView> : undefined}
    >
      {/* The portal carries the direction, but not the locale. */}
      <LocaleView at={at} style={[styles.body, { maxWidth: widest, gap: theme.spacing.slotGap }]}>{children}</LocaleView>
    </Sheet>
  );
}

export interface PickerActionsProps {
  cancelLabel: string;
  applyLabel: string;
  applyDisabled?: boolean;
  onCancel: () => void;
  onApply: () => void;
}

export function PickerActions({ cancelLabel, applyLabel, applyDisabled, onCancel, onApply }: PickerActionsProps) {
  const theme = useTheme();
  return (
    <View style={[styles.actions, { gap: theme.spacing.stackGap }]}>
      <Button variant="soft" color="contrast" style={styles.action} onPress={onCancel}>{cancelLabel}</Button>
      <Button style={styles.action} disabled={applyDisabled} onPress={onApply}>{applyLabel}</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flexShrink: 1, width: "100%", alignSelf: "center" },
  actions: { flexDirection: "row" },
  action: { flex: 1 },
});
