import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View } from "react-native";
import IconPencil from "@tabler/icons-react-native/IconPencil";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, SpinnerRing } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import { useRowSettings } from "./context";
import { Field } from "./Field";
import { alignOf, flexAlign } from "./Row";
import type { Cell } from "./types";

export type CellEditorMode = "text" | "number";

/** Reads a typed number, with Persian and Arabic digits and separators too. Undefined when it is not one. */
export function parseNumber(typed: string): number | undefined {
  const plain = typed.trim()
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[٬\s]/g, "").replace(/٫/g, ".").replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".");
  return plain !== "" && Number.isFinite(Number(plain)) ? Number(plain) : undefined;
}

export interface UseCellEditResult {
  editing: boolean;
  value: string;
  setValue: (value: string) => void;
  start: () => void;
  /** Sends the value to `onCellEdit`. The editor stays open with an error when it throws or rejects. */
  commit: () => Promise<void>;
  cancel: () => void;
  isPending: boolean;
  failed: boolean;
}

/** Drives one cell from tap to saved. */
export function useCellEdit<TData>(cell: Cell<TData>, { initialValue, mode = "text" }: { initialValue: string | number; mode?: CellEditorMode }): UseCellEditResult {
  const { onCellEdit } = useRowSettings<TData>();
  const [editing, setEditing] = useState(false);
  const [value, setText] = useState("");
  const [isPending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  // Return and the blur after it both ask to save. The first one wins.
  const busy = useRef(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const start = useCallback(() => { setText(String(initialValue ?? "")); setFailed(false); busy.current = false; setEditing(true); }, [initialValue]);
  const cancel = useCallback(() => { busy.current = true; setEditing(false); setFailed(false); }, []);
  const setValue = useCallback((next: string) => { setText(next); setFailed(false); }, []);
  const commit = useCallback(async () => {
    if (busy.current) return;
    if (value === String(initialValue ?? "")) { cancel(); return; }
    const next = mode === "number" ? parseNumber(value) : value;
    if (next === undefined) { setFailed(true); return; }
    busy.current = true;
    try {
      const saving = onCellEdit?.(cell.row, cell.column.id, next);
      if (saving) { setPending(true); await saving; }
      if (alive.current) setEditing(false);
    } catch {
      if (alive.current) { setFailed(true); busy.current = false; }
    } finally {
      if (alive.current) setPending(false);
    }
  }, [value, initialValue, mode, onCellEdit, cell, cancel]);
  return { editing, value, setValue, start, commit, cancel, isPending, failed };
}

export interface EditableCellProps<TData = unknown> {
  cell: Cell<TData>;
  mode?: CellEditorMode;
  /** The value to edit. Default `cell.getValue()`. */
  getValue?: () => string | number;
  /** How the resting value is written. */
  format?: (value: string | number) => string;
}

/** Use it as a column's `cell`, with `interactive: true`. A tap turns the value into a field. Return or leaving the field saves, Escape restores. */
export function EditableCell<TData>({ cell, mode = "text", getValue, format = String }: EditableCellProps<TData>) {
  const theme = useTheme();
  const { metrics, labels, rowLabel } = useRowSettings<TData>();
  const initial = (getValue ?? (cell.getValue as () => string | number))();
  const edit = useCellEdit(cell, { initialValue: initial, mode });
  const align = alignOf(cell.column);
  const name = `${cell.column.label}, ${rowLabel(cell.row)}`;
  const { failed } = edit;
  useEffect(() => { if (failed && Platform.OS !== "web") AccessibilityInfo.announceForAccessibility(labels.editFailed); }, [failed, labels.editFailed]);

  if (edit.editing) {
    return (
      <View style={[styles.editor, { marginHorizontal: -theme.space[2] }]}>
        <Field
          size="2xs"
          autoFocus
          selectTextOnFocus
          value={edit.value}
          onChangeText={edit.setValue}
          onSubmitEditing={() => void edit.commit()}
          onBlur={() => void edit.commit()}
          onKeyPress={(event) => { if (event.nativeEvent.key === "Escape") edit.cancel(); }}
          inputMode={mode === "number" ? "decimal" : "text"}
          returnKeyType="done"
          editable={!edit.isPending}
          status={edit.failed ? "error" : undefined}
          accessibilityLabel={name}
          accessibilityHint={edit.failed ? labels.editFailed : undefined}
          {...(Platform.OS === "web" ? { "aria-invalid": edit.failed } as object : null)}
          style={{ paddingHorizontal: theme.space[2] }}
          inputStyle={theme.type(metrics.text)}
          after={edit.isPending ? <SpinnerRing size={14} color={theme.color.primarySolid} /> : null}
        />
        {edit.failed ? <Text size="1" tone="danger" accessibilityLiveRegion="polite">{labels.editFailed}</Text> : null}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${initial == null || initial === "" ? labels.noValue : format(initial)}`}
      accessibilityHint={labels.edit}
      onPress={edit.start}
      radius={theme.radius.action}
      style={({ pressed, hovered }) => [
        styles.value,
        { gap: theme.space[1.5], minHeight: theme.size["2xs"], justifyContent: flexAlign[align], marginHorizontal: -theme.space[2], paddingHorizontal: theme.space[2] },
        pressed || hovered ? { backgroundColor: theme.palette.neutral.a3 } : null,
      ]}
    >
      <Text numberOfLines={1} style={[theme.type(metrics.text), styles.text, { fontVariant: cell.column.columnDef.numeric ? ["tabular-nums"] : undefined }]}>{initial == null || initial === "" ? "—" : format(initial)}</Text>
      <Icon icon={IconPencil} size={metrics.icon} color="muted" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  editor: { alignSelf: "stretch", gap: 2 },
  value: { alignSelf: "stretch", flexDirection: "row", alignItems: "center" },
  text: { flexShrink: 1 },
});
