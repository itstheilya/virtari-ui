import { Children, createContext, isValidElement, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { FlatList, ScrollView, View, type LayoutChangeEvent, type ViewProps } from "react-native";
import IconX from "@tabler/icons-react-native/IconX";
import { ContentStyleContext, controlText, readableText, useField, useTheme } from "@virtari-packages/native-core";
import { FIELD_MENU_ENTER, MenuCheck, MenuPanel, MenuRow, useMenuTrack, type MenuPanelProps, type MenuTrack } from "@virtari-packages/native-dropdown-menu";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, SpinnerRing } from "@virtari-packages/native-primitives";
import type { ViewRef } from "@virtari-packages/native-utils";
import { OptionLabel, OptionNote, OptionRow, OptionSeparator } from "./OptionRow";
import { SearchField, type SearchFieldProps } from "./SearchField";
import { MENU_LIMIT, SELECT_SIZES, type SelectAppearance, type SelectPresentation, type SelectSize } from "./Select.tokens";
import { Sheet, useSheetScroll } from "./Sheet";
import { TriggerFrame, type SelectTriggerLook } from "./TriggerFrame";
import { ComboboxContext, useCombobox, useComboboxContext, type ComboboxContextValue, type ComboboxItemData, type UseComboboxProps } from "./useCombobox";

export type ComboboxSize = SelectSize;
export type ComboboxAppearance = SelectAppearance;

interface Frame {
  size: ComboboxSize;
  appearance: ComboboxAppearance;
  presentation: "menu" | "sheet";
  setPresentation: (presentation: "menu" | "sheet") => void;
  track: MenuTrack;
  triggerRef: { current: ViewRef | null };
}
const FrameContext = createContext<Frame | null>(null);
const useFrame = () => useContext(FrameContext)!;

export interface ComboboxProps<T extends ComboboxItemData = ComboboxItemData> extends UseComboboxProps<T> {
  size?: ComboboxSize;
  appearance?: ComboboxAppearance;
  children?: ReactNode;
}

export function Combobox<T extends ComboboxItemData = ComboboxItemData>({ size = "md", appearance = "soft", children, ...props }: ComboboxProps<T>) {
  const combobox = useCombobox(props);
  const [presentation, setPresentation] = useState<"menu" | "sheet">("sheet");
  const triggerRef = useRef<ViewRef | null>(null);
  const { setOpen } = combobox;
  const track = useMenuTrack({ open: combobox.open, onOpen: () => setOpen(true), disabled: combobox.disabled });
  const frame = useMemo(() => ({ size, appearance, presentation, setPresentation, track, triggerRef }), [size, appearance, presentation, track]);
  return <ComboboxContext.Provider value={combobox}><FrameContext.Provider value={frame}>{children}</FrameContext.Provider></ComboboxContext.Provider>;
}

export interface ComboboxTriggerProps extends Omit<SelectTriggerLook, "size" | "appearance" | "loading"> {
  placeholder?: ReactNode;
  renderValue?: (item: ComboboxItemData) => ReactNode;
  /** Names the cross on a chip. */
  removeLabel?: (label: string) => string;
  testID?: string;
}

export function ComboboxTrigger({ placeholder = "Select…", renderValue, removeLabel = (label) => `Remove ${label}`, disabled, invalid, ...props }: ComboboxTriggerProps) {
  const combobox = useComboboxContext();
  const { size, appearance, presentation, track, triggerRef } = useFrame();
  const { selectedItems, multiple, open, setOpen } = combobox;
  const first = selectedItems[0];
  const words = selectedItems.map((item) => item.label);
  return (
    <TriggerFrame
      {...props}
      size={size}
      appearance={appearance}
      loading={combobox.loading}
      invalid={invalid ?? combobox.invalid}
      disabled={combobox.disabled || disabled || undefined}
      open={open}
      valueText={words.join(", ")}
      filled={selectedItems.length > 0}
      onOpen={() => setOpen(!open)}
      onClear={combobox.clearValue}
      track={presentation === "menu" ? track : null}
      triggerRef={triggerRef}
      // The crosses sit inside the field, where a screen reader does not look for buttons.
      accessibilityActions={multiple ? selectedItems.map((item) => ({ name: `remove:${item.value}`, label: removeLabel(item.label) })) : undefined}
      onAccessibilityAction={(event) => combobox.removeValue(event.nativeEvent.actionName.slice(7))}
    >
      {!first
        ? controlText(placeholder, { numberOfLines: 1, style: { flexShrink: 1 } })
        : multiple
          ? <Chips items={selectedItems} size={size} removeLabel={removeLabel} onRemove={combobox.disabled ? undefined : combobox.removeValue} />
          : controlText(renderValue ? renderValue(first) : first.label, { numberOfLines: 1, style: { flexShrink: 1 } })}
    </TriggerFrame>
  );
}

/** Chips on one line. What does not fit becomes a count. */
function Chips({ items, size, removeLabel, onRemove }: { items: readonly ComboboxItemData[]; size: ComboboxSize; removeLabel: (label: string) => string; onRemove?: (value: string) => void }) {
  const theme = useTheme();
  const { chip, text } = SELECT_SIZES[size];
  const [room, setRoom] = useState(0);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const gap = theme.space[1];
  const small = text === "base" || text === "lg" || text === "xl" ? "sm" as const : "xs" as const;
  const content = useMemo(() => ({ color: theme.color.text, iconSize: 14, text: theme.type(small, "medium", "snug") }), [theme, small]);
  const measure = (key: string) => (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setWidths((now) => (Math.abs((now[key] ?? 0) - width) < 0.5 ? now : { ...now, [key]: width }));
  };
  const total = (count: number) => items.slice(0, count).reduce((sum, item) => sum + (widths[item.value] ?? 0) + gap, 0);
  const measured = room > 0 && items.every((item) => widths[item.value]);
  let fits = items.length;
  if (measured && total(fits) - gap > room) {
    do fits--; while (fits > 0 && total(fits) + (widths["+"] ?? 0) > room);
  }
  const pill = (key: string, words: string, remove?: () => void) => (
    <View key={key} style={{ flexDirection: "row", alignItems: "center", minHeight: chip, borderRadius: theme.radius.chip, paddingStart: theme.space[2.5], paddingEnd: remove ? 0 : theme.space[2.5], backgroundColor: theme.palette.neutral.a4 }}>
      {controlText(words, { numberOfLines: 1, style: { flexShrink: 1 } })}
      {remove ? (
        <Pressable accessibilityRole="button" accessibilityLabel={removeLabel(words)} scale="icon" radius={theme.radius.full} hitSlop={{ top: 8, bottom: 8, left: 0, right: 0 }} onPress={remove} style={{ width: chip, minHeight: chip, alignItems: "center", justifyContent: "center" }}>
          <Icon icon={IconX} size={14} color="muted" />
        </Pressable>
      ) : null}
    </View>
  );
  const remove = (item: ComboboxItemData) => (onRemove ? () => onRemove(item.value) : undefined);
  return (
    <ContentStyleContext.Provider value={content}>
      <View style={{ flex: 1, minWidth: 0 }} onLayout={(event) => setRoom(event.nativeEvent.layout.width)}>
        {/* Laid out at full width and out of sight, to know what each chip needs. */}
        <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden pointerEvents="none" style={{ position: "absolute", width: 4000, flexDirection: "row", opacity: 0, height: 0, overflow: "hidden" }}>
          {items.map((item) => <View key={item.value} onLayout={measure(item.value)}>{pill(item.value, item.label, remove(item))}</View>)}
          <View onLayout={measure("+")}>{pill("+", `+${items.length}`)}</View>
        </View>
        <View style={{ flexDirection: "row", gap, opacity: measured ? 1 : 0 }}>
          {fits === 0 && items.length === 1 ? <View style={{ flexShrink: 1 }}>{pill(items[0]!.value, items[0]!.label, remove(items[0]!))}</View> : items.slice(0, fits).map((item) => pill(item.value, item.label, remove(item)))}
          {fits < items.length && items.length > 1 ? pill("+", `+${items.length - fits}`) : null}
        </View>
      </View>
    </ContentStyleContext.Provider>
  );
}

export interface ComboboxContentProps extends Pick<MenuPanelProps, "align" | "side" | "sideOffset" | "style"> {
  /** `auto` is a sheet, except for a short list without search. */
  presentation?: SelectPresentation;
  /** Heading of the sheet. The field's label by default. */
  title?: ReactNode;
  description?: ReactNode;
  closeLabel?: string;
  /** Ends a multiple choice. */
  doneLabel?: string;
  children?: ReactNode;
}

export function ComboboxContent({ presentation = "auto", title, description, closeLabel, doneLabel = "Done", align = "start", side, sideOffset = 4, style, children }: ComboboxContentProps) {
  const combobox = useComboboxContext();
  const frame = useFrame();
  const field = useField();
  const { open, setOpen, searchable, multiple, filteredItems } = combobox;
  const { setPresentation, track, triggerRef } = frame;
  const long = searchable || filteredItems.length > MENU_LIMIT;
  const kind = presentation === "auto" ? (long ? "sheet" : "menu") : presentation;
  useLayoutEffect(() => { setPresentation(kind); }, [kind, setPresentation]);
  const heading = title ?? field?.label;
  const name = readableText(heading) || undefined;
  const inside = <ComboboxContext.Provider value={combobox}><FrameContext.Provider value={frame}>{children}</FrameContext.Provider></ComboboxContext.Provider>;
  return kind === "menu" ? (
    <MenuPanel open={open} onDismiss={() => setOpen(false)} track={track} triggerRef={triggerRef} role="listbox" enter={FIELD_MENU_ENTER} matchWidth align={align} side={side} sideOffset={sideOffset} accessibilityLabel={name} style={style}>{inside}</MenuPanel>
  ) : (
    <Sheet open={open} onDismiss={() => setOpen(false)} title={heading ?? (multiple ? " " : undefined)} description={description} accessibilityLabel={name} closeLabel={closeLabel} doneLabel={multiple ? doneLabel : undefined} tall={long} triggerRef={triggerRef}>{inside}</Sheet>
  );
}

export type ComboboxInputProps = Omit<SearchFieldProps, "value" | "onValueChange">;
/** Search. It waits for a tap unless `autoFocus` is set, so the keyboard does not cover the list at once. */
export function ComboboxInput({ onSubmitEditing, ...props }: ComboboxInputProps) {
  const theme = useTheme();
  const { searchable, searchQuery, setSearchQuery } = useComboboxContext();
  if (!searchable) return null;
  return <SearchField {...props} onSubmitEditing={onSubmitEditing} value={searchQuery} onValueChange={setSearchQuery} style={[{ paddingHorizontal: theme.space[4], paddingBottom: theme.space[2] }, props.style]} />;
}

export interface ComboboxListProps { children?: ReactNode }
/** Holds the rows. `ComboboxOptions` scrolls by itself; items written out by hand scroll here. */
export function ComboboxList({ children }: ComboboxListProps) {
  const theme = useTheme();
  const scroll = useSheetScroll();
  const { presentation } = useFrame();
  if (presentation === "menu") return <>{children}</>;
  if (Children.toArray(children).some((child) => isValidElement(child) && child.type === ComboboxOptions)) return <View style={{ flex: 1 }}>{children}</View>;
  return <ScrollView {...scroll} role="list" style={{ flexShrink: 1 }} contentContainerStyle={{ paddingBottom: theme.space[4] }}>{children}</ScrollView>;
}

export interface ComboboxOptionsProps {
  children: (item: ComboboxItemData, index: number) => ReactNode;
}

/** Draws the found items. In a sheet only the rows near the screen exist, so thousands are fine. */
export function ComboboxOptions({ children }: ComboboxOptionsProps) {
  const theme = useTheme();
  const scroll = useSheetScroll();
  const { presentation } = useFrame();
  const { filteredItems, loading, isSelected, multiple, searchQuery } = useComboboxContext();
  const list = useRef<FlatList<ComboboxItemData>>(null);
  const [row, setRow] = useState(0);
  const chosen = multiple ? -1 : filteredItems.findIndex((item) => isSelected(item.value));
  const start = useRef(chosen);
  useEffect(() => {
    // Rows share one height, so the first one tells where the current choice is.
    if (row && start.current > 6) list.current?.scrollToOffset({ offset: row * (start.current - 3), animated: false });
  }, [row]);
  useEffect(() => { if (searchQuery) list.current?.scrollToOffset({ offset: 0, animated: false }); }, [searchQuery]);

  if (loading || !filteredItems.length) return null;
  if (presentation === "menu") return <>{filteredItems.map(children)}</>;
  return (
    <FlatList
      {...scroll}
      ref={list}
      role="list"
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: theme.space[4] }}
      data={filteredItems as ComboboxItemData[]}
      keyExtractor={(item) => item.value}
      getItemLayout={row ? (_, index) => ({ length: row, offset: row * index, index }) : undefined}
      initialNumToRender={14}
      renderItem={({ item, index }) => index === 0
        ? <View onLayout={(event) => { if (!row) setRow(event.nativeEvent.layout.height); }}>{children(item, index)}</View>
        : children(item, index) as ReactElement}
    />
  );
}

export interface ComboboxItemProps {
  value: string;
  disabled?: boolean;
  onSelect?: (value: string) => void;
  accessibilityLabel?: string;
  children?: ReactNode;
}

export function ComboboxItem({ value, disabled, onSelect, accessibilityLabel, children }: ComboboxItemProps) {
  const { isSelected, toggleValue, multiple, filteredItems } = useComboboxContext();
  const { presentation } = useFrame();
  const selected = isSelected(value);
  const off = disabled ?? filteredItems.find((item) => item.value === value)?.disabled ?? false;
  const choose = () => { toggleValue(value); onSelect?.(value); };
  if (presentation === "menu") {
    return (
      <MenuRow role="option" accessibilityRole={undefined} accessibilityLabel={accessibilityLabel} accessibilityState={{ selected }} chosen={selected} disabled={off} onChoose={choose} end={<MenuCheck checked={selected} />}>{children}</MenuRow>
    );
  }
  return <OptionRow accessibilityLabel={accessibilityLabel} role={multiple ? "checkbox" : "option"} selected={selected} disabled={off} onPress={choose}>{children}</OptionRow>;
}

export interface ComboboxGroupProps extends ViewProps { heading?: ReactNode }
export function ComboboxGroup({ heading, children, ...props }: ComboboxGroupProps) {
  return <View role="group" {...props}>{heading ? <OptionLabel>{heading}</OptionLabel> : null}{children}</View>;
}

export interface ComboboxEmptyProps { children?: ReactNode }
export function ComboboxEmpty({ children }: ComboboxEmptyProps) {
  const { filteredItems, loading, emptyMessage } = useComboboxContext();
  return loading || filteredItems.length ? null : <OptionNote live>{children ?? emptyMessage}</OptionNote>;
}

export interface ComboboxLoadingProps { children?: ReactNode }
export function ComboboxLoading({ children = "Loading…" }: ComboboxLoadingProps) {
  const theme = useTheme();
  const { loading } = useComboboxContext();
  return loading ? <OptionNote live lead={<SpinnerRing size={18} color={theme.color.iconMuted} />}>{children}</OptionNote> : null;
}

export const ComboboxSeparator = OptionSeparator;
export type { ComboboxContextValue };
