import { createContext, useContext, useId, useLayoutEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { CornerInside, Surface, controlText, readableText, useTheme } from "@virtari-packages/native-core";
import { SpinnerRing } from "@virtari-packages/native-primitives";
import { OptionLabel, OptionNote, OptionRow, OptionSeparator, SearchField, useSheetScroll, type SearchFieldProps } from "@virtari-packages/native-select";
import { useControllableState } from "@virtari-packages/native-utils";
import { commandScore } from "./score";

/** Same shape as the web: a score from 0 to 1, where 0 hides the item. */
export type CommandFilter = (value: string, search: string, keywords?: readonly string[]) => number;

interface Entry { id: string; text: string; group: Group | null; props: CommandItemProps }
interface Group { id: string; heading: ReactNode }

function createEntries() {
  const entries = new Map<string, Entry>();
  const listeners = new Set<() => void>();
  let loading = 0;
  let state = { entries: [] as readonly Entry[], loading: false };
  const publish = () => { state = { entries: [...entries.values()], loading: loading > 0 }; listeners.forEach((listener) => listener()); };
  return {
    set(entry: Entry) {
      const now = entries.get(entry.id);
      const same = now && now.text === entry.text && now.group === entry.group
        && Object.keys({ ...now.props, ...entry.props }).every((key) => Object.is(now.props[key as keyof CommandItemProps], entry.props[key as keyof CommandItemProps]));
      if (same) return;
      entries.set(entry.id, entry);
      publish();
    },
    remove(id: string) { if (entries.delete(id)) publish(); },
    load() { loading++; publish(); return () => { loading--; publish(); }; },
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    snapshot: () => state,
  };
}

interface CommandContextValue {
  query: string;
  setQuery: (query: string) => void;
  store: ReturnType<typeof createEntries>;
  /** The palette sorts and hides rows itself. Off without a query, and when the app does the searching. */
  sorting: boolean;
  filter: CommandFilter;
}
const CommandContext = createContext<CommandContextValue | null>(null);
const useCommand = () => {
  const command = useContext(CommandContext);
  if (!command) throw new Error("Virtari Command parts must be inside <Command.Root> or <CommandDialog>.");
  return command;
};
const GroupContext = createContext<Group | null>(null);
/** Set by the dialog, which gives the input its cancel button and the list the rest of the sheet. */
export const DialogContext = createContext<{ cancel: () => void; cancelLabel: string } | null>(null);

function useResults({ query, store, sorting, filter }: CommandContextValue) {
  const state = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot);
  return useMemo(() => {
    if (!sorting) return { ...state, groups: null, first: null, count: state.entries.length };
    const groups = new Map<string, { heading: ReactNode; best: number; rows: Array<{ entry: Entry; score: number }> }>();
    for (const entry of state.entries) {
      const score = filter(entry.text, query, entry.props.keywords);
      if (score <= 0) continue;
      const key = entry.group?.id ?? "";
      const group = groups.get(key) ?? { heading: entry.group?.heading, best: 0, rows: [] };
      group.rows.push({ entry, score });
      group.best = Math.max(group.best, score);
      groups.set(key, group);
    }
    const sorted = [...groups].map(([id, group]) => ({ id, ...group, rows: group.rows.sort((a, b) => b.score - a.score) })).sort((a, b) => b.best - a.best);
    const rows = sorted.flatMap((group) => group.rows);
    return { ...state, groups: sorted, first: rows.find(({ entry }) => !entry.props.disabled)?.entry ?? null, count: rows.length };
  }, [state, query, sorting, filter]);
}

const choose = ({ text, props }: Entry) => props.onSelect?.(props.value ?? text);

export interface CommandProviderProps {
  /** Replaces the built-in fuzzy score. */
  filter?: CommandFilter;
  /** Set to false when the app or a server already searched. Items then stay as given. */
  shouldFilter?: boolean;
  children?: ReactNode;
}
export function CommandProvider({ filter = commandScore, shouldFilter = true, children }: CommandProviderProps) {
  const [query, setQuery] = useState("");
  const [store] = useState(createEntries);
  const value = useMemo(() => ({ query, setQuery, store, filter, sorting: shouldFilter && query.trim() !== "" }), [query, store, filter, shouldFilter]);
  return <CommandContext.Provider value={value}>{children}</CommandContext.Provider>;
}

export interface CommandRootProps extends CommandProviderProps {
  /** Names the palette for screen readers. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}
/** A palette on the page itself. Give it a height limit with `style`; 400 points by default. */
export function CommandRoot({ label, style, children, ...props }: CommandRootProps) {
  const theme = useTheme();
  return (
    <Surface role="overlay" radius={theme.radius.command} accessibilityLabel={label} style={[{ maxHeight: 400, paddingTop: theme.space[3] }, style]}>
      <View style={{ flexShrink: 1, overflow: "hidden", borderRadius: theme.radius.command }}><CornerInside outer={theme.radius.command} gap={0}><CommandProvider {...props}>{children}</CommandProvider></CornerInside></View>
    </Surface>
  );
}

export interface CommandInputProps extends Omit<SearchFieldProps, "value" | "onValueChange"> {
  value?: string;
  onValueChange?: (value: string) => void;
}
/** The search field. The keyboard's return key runs the best match. */
export function CommandInput({ value: given, onValueChange, autoFocus, placeholder = "Type a command…", onSubmitEditing, style, ...props }: CommandInputProps) {
  const theme = useTheme();
  const command = useCommand();
  const dialog = useContext(DialogContext);
  const { first } = useResults(command);
  const [value, setValue] = useControllableState({ value: given, defaultValue: "", onChange: onValueChange });
  const { setQuery } = command;
  useLayoutEffect(() => { setQuery(value); }, [value, setQuery]);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space[1], paddingStart: theme.space[4], paddingEnd: dialog ? theme.space[1] : theme.space[4], paddingBottom: theme.space[2] }}>
      <SearchField
        enterKeyHint="go"
        submitBehavior={first ? "submit" : "blurAndSubmit"}
        {...props}
        autoFocus={autoFocus ?? dialog !== null}
        placeholder={placeholder}
        value={value}
        onValueChange={setValue}
        onSubmitEditing={(event) => { onSubmitEditing?.(event); if (first) choose(first); }}
        style={[{ flex: 1 }, style]}
      />
      {dialog ? <Button variant="ghost" onPress={dialog.cancel} style={{ paddingHorizontal: theme.space[3] }}>{dialog.cancelLabel}</Button> : null}
    </View>
  );
}

export interface CommandListProps { children?: ReactNode; style?: StyleProp<ViewStyle> }
export function CommandList({ children, style }: CommandListProps) {
  const theme = useTheme();
  const scroll = useSheetScroll();
  const { groups, first } = useResults(useCommand());
  return (
    <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled {...scroll} role="list" style={[{ flexShrink: 1 }, style]} contentContainerStyle={{ paddingBottom: theme.space[4] }}>
      {groups?.map((group) => (
        <View key={group.id} role="group">
          {group.heading ? <OptionLabel>{group.heading}</OptionLabel> : null}
          {group.rows.map(({ entry }) => <CommandRow key={entry.id} entry={entry} active={entry === first} />)}
        </View>
      ))}
      {children}
    </ScrollView>
  );
}

function CommandRow({ entry, active = false }: { entry: Entry; active?: boolean }) {
  const { disabled, leftSection, rightSection, children, accessibilityLabel } = entry.props;
  return (
    <OptionRow role="button" selected={false} active={active} disabled={disabled} accessibilityLabel={accessibilityLabel} onPress={() => choose(entry)} end={controlText(rightSection)}>
      {leftSection}{children}
    </OptionRow>
  );
}

export interface CommandItemProps {
  /** Given to `onSelect`. The item's words by default. */
  value?: string;
  /** More words that find it. */
  keywords?: readonly string[];
  disabled?: boolean;
  onSelect?: (value: string) => void;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  accessibilityLabel?: string;
  children?: ReactNode;
}
export function CommandItem(props: CommandItemProps) {
  const { store, sorting } = useCommand();
  const group = useContext(GroupContext);
  const id = useId();
  const entry: Entry = { id, text: readableText(props.children) || props.accessibilityLabel || props.value || "", group, props };
  // While a search is on, the list draws the rows in order of their score. The items only report themselves.
  useLayoutEffect(() => { store.set(entry); });
  useLayoutEffect(() => () => store.remove(id), [store, id]);
  return sorting ? null : <CommandRow entry={entry} />;
}

export interface CommandGroupProps { heading?: ReactNode; children?: ReactNode }
export function CommandGroup({ heading, children }: CommandGroupProps) {
  const { sorting } = useCommand();
  const id = useId();
  const words = readableText(heading);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a heading element is new on every render, its words are not
  const group = useMemo(() => ({ id, heading }), [id, words]);
  return (
    <GroupContext.Provider value={group}>
      {sorting ? children : <View role="group">{heading ? <OptionLabel>{heading}</OptionLabel> : null}{children}</View>}
    </GroupContext.Provider>
  );
}

export interface CommandEmptyProps { children?: ReactNode }
export function CommandEmpty({ children = "No results" }: CommandEmptyProps) {
  const { count, loading } = useResults(useCommand());
  return count || loading ? null : <OptionNote live>{children}</OptionNote>;
}

export interface CommandLoadingProps { children?: ReactNode }
/** Render it while the app is fetching. */
export function CommandLoading({ children = "Loading…" }: CommandLoadingProps) {
  const theme = useTheme();
  const { store } = useCommand();
  useLayoutEffect(() => store.load(), [store]);
  return <OptionNote live lead={<SpinnerRing size={18} color={theme.color.iconMuted} />}>{children}</OptionNote>;
}

export function CommandSeparator() {
  return useCommand().sorting ? null : <OptionSeparator />;
}
