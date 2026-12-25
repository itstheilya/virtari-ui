import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ScrollView, View, type TextProps, type ViewProps } from "react-native";
import { controlText, readableText, useField, useTheme } from "@virtari-packages/native-core";
import { FIELD_MENU_ENTER, MenuCheck, MenuLabel, MenuPanel, MenuRow, MenuSeparator, useMenuTrack, type MenuPanelProps, type MenuTrack } from "@virtari-packages/native-dropdown-menu";
import { useControllableState, type ScrollViewRef, type ViewRef } from "@virtari-packages/native-utils";
import { foldText } from "./fold";
import { OptionLabel, OptionNote, OptionRow, OptionSeparator } from "./OptionRow";
import { SearchField } from "./SearchField";
import { MENU_LIMIT, type SelectPresentation } from "./Select.tokens";
import { Sheet, useSheetScroll } from "./Sheet";
import { TriggerFrame, type SelectTriggerLook } from "./TriggerFrame";

interface Option { value: string; text: string; label: ReactNode }

/** What the items say about themselves. They report it while the list is closed, so the field knows its label and the list its length. */
function createOptions() {
  const options = new Map<string, Option>();
  const listeners = new Set<() => void>();
  let list: readonly Option[] = [];
  const publish = () => { list = [...options.values()]; listeners.forEach((listener) => listener()); };
  return {
    set(option: Option) {
      const now = options.get(option.value);
      if (now && now.text === option.text && now.label === option.label) return;
      options.set(option.value, option);
      publish();
    },
    remove(value: string) { if (options.delete(value)) publish(); },
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    snapshot: () => list,
  };
}

interface SelectContextValue {
  value: string;
  setValue: (value: string) => void;
  choose: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled: boolean;
  options: ReturnType<typeof createOptions>;
  presentation: "menu" | "sheet";
  setPresentation: (presentation: "menu" | "sheet") => void;
  track: MenuTrack;
  triggerRef: { current: ViewRef | null };
}
const SelectContext = createContext<SelectContextValue | null>(null);
const useSelect = () => {
  const select = useContext(SelectContext);
  if (!select) throw new Error("Virtari Select parts must be inside <Select>.");
  return select;
};
const useOptions = ({ options }: SelectContextValue) => useSyncExternalStore(options.subscribe, options.snapshot, options.snapshot);

export interface SelectProps {
  value?: string;
  /** An empty string is no selection. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children?: ReactNode;
}

export function Select({ value: given, defaultValue = "", onValueChange, open: givenOpen, defaultOpen = false, onOpenChange, disabled = false, children }: SelectProps) {
  const [value, setValue] = useControllableState({ value: given, defaultValue, onChange: onValueChange });
  const [open, setOpen] = useControllableState({ value: givenOpen, defaultValue: defaultOpen, onChange: onOpenChange });
  const [options] = useState(createOptions);
  const [presentation, setPresentation] = useState<"menu" | "sheet">("menu");
  const triggerRef = useRef<ViewRef | null>(null);
  const track = useMenuTrack({ open, onOpen: () => setOpen(true), disabled });
  const choose = useCallback((next: string) => { setValue(next); setOpen(false); }, [setValue, setOpen]);
  const context = useMemo<SelectContextValue>(() => (
    { value, setValue, choose, open, setOpen, disabled, options, presentation, setPresentation, track, triggerRef }
  ), [value, setValue, choose, open, setOpen, disabled, options, presentation, track]);
  return <SelectContext.Provider value={context}>{children}</SelectContext.Provider>;
}

export interface SelectTriggerProps extends SelectTriggerLook {
  /** Runs after the selection is emptied. */
  onClear?: () => void;
  testID?: string;
  children?: ReactNode;
}

export function SelectTrigger({ onClear, disabled, children, ...props }: SelectTriggerProps) {
  const select = useSelect();
  const chosen = useOptions(select).find((option) => option.value === select.value);
  return (
    <TriggerFrame
      {...props}
      disabled={select.disabled || disabled}
      open={select.open}
      valueText={chosen?.text ?? select.value}
      filled={select.value !== ""}
      onOpen={() => select.setOpen(!select.open)}
      onClear={() => { select.setValue(""); onClear?.(); }}
      track={select.presentation === "menu" ? select.track : null}
      triggerRef={select.triggerRef}
    >
      {children}
    </TriggerFrame>
  );
}

export interface SelectValueProps extends Omit<TextProps, "children"> {
  /** Shown while nothing is selected. */
  placeholder?: ReactNode;
  /** Replaces the chosen item's own content. */
  children?: ReactNode;
}

export function SelectValue({ placeholder, children, style, ...props }: SelectValueProps) {
  const select = useSelect();
  const chosen = useOptions(select).find((option) => option.value === select.value);
  const shown = select.value === "" ? placeholder : children ?? chosen?.label ?? select.value;
  return <>{controlText(shown, { numberOfLines: 1, ...props, style: [{ flexShrink: 1 }, style] })}</>;
}

type ListMode = "collect" | "menu" | "sheet";
interface ListState { mode: ListMode; query: string; content: { current: ViewRef | null } | null; reveal: ((y: number) => void) | null }
const COLLECT: ListState = { mode: "collect", query: "", content: null, reveal: null };
const ListContext = createContext<ListState>(COLLECT);

export interface SelectContentProps extends Pick<MenuPanelProps, "align" | "side" | "sideOffset" | "style"> {
  presentation?: SelectPresentation;
  /** Search in the sheet. By default a sheet has it when the list is long. */
  searchable?: boolean;
  /** Heading of the sheet. The field's label by default. */
  title?: ReactNode;
  searchPlaceholder?: string;
  /** Shown when a search finds nothing. */
  emptyMessage?: ReactNode;
  closeLabel?: string;
  children?: ReactNode;
}

export function SelectContent({ presentation = "auto", searchable, title, searchPlaceholder = "Search…", emptyMessage = "No results", closeLabel, align = "start", side, sideOffset = 4, style, children }: SelectContentProps) {
  const select = useSelect();
  const field = useField();
  const count = useOptions(select).length;
  const kind = presentation === "auto" ? (count > MENU_LIMIT ? "sheet" : "menu") : presentation;
  const { open, setOpen, setPresentation, track, triggerRef } = select;
  useLayoutEffect(() => { setPresentation(kind); }, [kind, setPresentation]);
  const heading = title ?? field?.label;
  const name = readableText(heading) || undefined;
  const list = useMemo<ListState>(() => ({ ...COLLECT, mode: "menu" }), []);
  return (
    <>
      <View style={{ display: "none" }}><ListContext.Provider value={COLLECT}>{children}</ListContext.Provider></View>
      {kind === "menu" ? (
        <MenuPanel open={open} onDismiss={() => setOpen(false)} track={track} triggerRef={triggerRef} role="listbox" enter={FIELD_MENU_ENTER} matchWidth align={align} side={side} sideOffset={sideOffset} accessibilityLabel={name} style={style}>
          <SelectContext.Provider value={select}><ListContext.Provider value={list}>{children}</ListContext.Provider></SelectContext.Provider>
        </MenuPanel>
      ) : (
        <Sheet open={open} onDismiss={() => setOpen(false)} title={heading} accessibilityLabel={name} closeLabel={closeLabel} tall={searchable ?? count > MENU_LIMIT} triggerRef={triggerRef}>
          <SelectContext.Provider value={select}>
            <SheetList searchable={searchable ?? count > MENU_LIMIT} searchPlaceholder={searchPlaceholder} emptyMessage={emptyMessage}>{children}</SheetList>
          </SelectContext.Provider>
        </Sheet>
      )}
    </>
  );
}

function SheetList({ searchable, searchPlaceholder, emptyMessage, children }: { searchable: boolean; searchPlaceholder: string; emptyMessage: ReactNode; children: ReactNode }) {
  const theme = useTheme();
  const scroll = useSheetScroll();
  const options = useOptions(useSelect());
  const [query, setQuery] = useState("");
  const scroller = useRef<ScrollViewRef>(null);
  const content = useRef<ViewRef>(null);
  const height = useRef(0);
  const folded = foldText(query);
  const none = folded !== "" && !options.some((option) => foldText(option.text).includes(folded));
  const list = useMemo<ListState>(() => ({
    mode: "sheet", query: folded, content,
    reveal: (y) => { if (y > height.current * 0.6) scroller.current?.scrollTo({ y: y - height.current / 3, animated: false }); },
  }), [folded]);
  return (
    <>
      {searchable ? <SearchField value={query} onValueChange={setQuery} placeholder={searchPlaceholder} style={{ paddingHorizontal: theme.space[4], paddingBottom: theme.space[2] }} /> : null}
      <ScrollView {...scroll} ref={scroller} role="list" style={{ flexShrink: 1 }} onLayout={(event) => { height.current = event.nativeEvent.layout.height; }}>
        <View ref={content} collapsable={false} style={{ paddingBottom: theme.space[4] }}>
          <ListContext.Provider value={list}>{children}</ListContext.Provider>
          {none ? <OptionNote live>{emptyMessage}</OptionNote> : null}
        </View>
      </ScrollView>
    </>
  );
}

export interface SelectItemProps {
  value: string;
  disabled?: boolean;
  /** Words for search and screen readers, when `children` is more than text. */
  textValue?: string;
  testID?: string;
  children?: ReactNode;
}

export function SelectItem({ value, disabled = false, textValue, children, testID }: SelectItemProps) {
  const { value: chosen, choose, options } = useSelect();
  const { mode, query, content, reveal } = useContext(ListContext);
  const text = textValue ?? readableText(children);
  const collecting = mode === "collect";
  const selected = chosen === value;
  const view = useRef<ViewRef>(null);
  const shown = useRef(false);

  useLayoutEffect(() => { if (collecting) options.set({ value, text, label: children }); });
  useLayoutEffect(() => (collecting ? () => options.remove(value) : undefined), [collecting, options, value]);

  if (collecting) return null;
  if (mode === "menu") {
    return (
      <MenuRow role="option" accessibilityRole={undefined} accessibilityLabel={textValue} accessibilityState={{ selected }} chosen={selected} disabled={disabled} testID={testID} onChoose={() => choose(value)} end={<MenuCheck checked={selected} />}>
        {children}
      </MenuRow>
    );
  }
  if (query && !foldText(text).includes(query)) return null;
  return (
    <OptionRow
      ref={view}
      accessibilityLabel={textValue}
      selected={selected}
      disabled={disabled}
      onPress={() => choose(value)}
      onLayout={selected ? () => {
        // A long list opens at the current choice.
        if (shown.current || !content?.current) return;
        shown.current = true;
        view.current?.measureLayout(content.current as never, (_x, y) => reveal?.(y), () => {});
      } : undefined}
    >
      {children}
    </OptionRow>
  );
}

export type SelectGroupProps = ViewProps;
/** Items that belong together. Its label hides while a search is on. */
export function SelectGroup(props: SelectGroupProps) {
  const { mode } = useContext(ListContext);
  return mode === "collect" ? <>{props.children}</> : <View role="group" {...props} />;
}

export interface SelectLabelProps { children?: ReactNode }
export function SelectLabel({ children }: SelectLabelProps) {
  const { mode, query } = useContext(ListContext);
  if (mode === "collect" || query) return null;
  return mode === "menu" ? <MenuLabel>{children}</MenuLabel> : <OptionLabel>{children}</OptionLabel>;
}

export function SelectSeparator() {
  const { mode, query } = useContext(ListContext);
  if (mode === "collect" || query) return null;
  return mode === "menu" ? <MenuSeparator /> : <OptionSeparator />;
}

export interface SelectEmptyProps { children?: ReactNode }
/** A line in place of items, when the app knows there are none. */
export function SelectEmpty({ children }: SelectEmptyProps) {
  return useContext(ListContext).mode === "collect" ? null : <OptionNote>{children}</OptionNote>;
}
