import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useControllableState, useEvent } from "@virtari-packages/native-utils";
import { foldText } from "./fold";

export interface ComboboxItemData {
  value: string;
  label: string;
  disabled?: boolean;
  /** Free slot for your own data. */
  [key: string]: unknown;
}
export type ComboboxFilter<T extends ComboboxItemData = ComboboxItemData> = (item: T, query: string) => boolean;

export interface UseComboboxProps<T extends ComboboxItemData = ComboboxItemData> {
  items: readonly T[];
  /** A string, or strings with `multiple`. */
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  multiple?: boolean;
  searchable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  loading?: boolean;
  emptyMessage?: ReactNode;
  /** Replaces the default search, which ignores case and accents. */
  filter?: ComboboxFilter<T>;
  /** Hands searching to the app: `items` are then shown as given. */
  onSearchChange?: (query: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface ComboboxContextValue {
  multiple: boolean;
  searchable: boolean;
  disabled: boolean;
  invalid: boolean | undefined;
  loading: boolean;
  emptyMessage: ReactNode;
  filteredItems: readonly ComboboxItemData[];
  selectedItems: readonly ComboboxItemData[];
  value: string | string[];
  isSelected: (value: string) => boolean;
  toggleValue: (value: string) => void;
  removeValue: (value: string) => void;
  clearValue: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const ComboboxContext = createContext<ComboboxContextValue | null>(null);
export function useComboboxContext(): ComboboxContextValue {
  const combobox = useContext(ComboboxContext);
  if (!combobox) throw new Error("Virtari Combobox parts must be inside <Combobox>.");
  return combobox;
}

export function useCombobox<T extends ComboboxItemData>({
  items, value: given, defaultValue, onValueChange, multiple = false, searchable = true, disabled = false, invalid, loading = false, emptyMessage = "No results",
  filter, onSearchChange, open: givenOpen, defaultOpen = false, onOpenChange,
}: UseComboboxProps<T>): ComboboxContextValue {
  const [value, setValue] = useControllableState<string | string[]>({ value: given, defaultValue: defaultValue ?? (multiple ? [] : ""), onChange: onValueChange });
  const [open, setOpen] = useControllableState({ value: givenOpen, defaultValue: defaultOpen, onChange: onOpenChange });
  const [searchQuery, setQuery] = useState("");
  const external = onSearchChange !== undefined;
  const search = useEvent(onSearchChange);
  const setSearchQuery = useCallback((query: string) => { setQuery(query); search(query); }, [search]);
  // Each visit starts with the whole list.
  useEffect(() => { if (!open && searchQuery) setSearchQuery(""); }, [open, searchQuery, setSearchQuery]);

  const chosen = useMemo(() => (Array.isArray(value) ? value : value ? [value] : []), [value]);
  const filteredItems = useMemo(() => {
    if (external || !searchable || !searchQuery.trim()) return items;
    const query = foldText(searchQuery);
    return items.filter((item) => (filter ? filter(item, searchQuery) : foldText(item.label).includes(query)));
  }, [items, external, searchable, searchQuery, filter]);
  const selectedItems = useMemo(() => {
    const known = new Map(items.map((item) => [item.value, item]));
    // A choice that a new page of results no longer contains still shows, by its value.
    return chosen.map((entry) => known.get(entry) ?? { value: entry, label: entry });
  }, [items, chosen]);

  const isSelected = useCallback((entry: string) => chosen.includes(entry), [chosen]);
  const removeValue = useCallback((entry: string) => { if (!disabled) setValue(multiple ? chosen.filter((other) => other !== entry) : ""); }, [disabled, setValue, multiple, chosen]);
  const toggleValue = useCallback((entry: string) => {
    if (disabled) return;
    if (multiple) setValue(chosen.includes(entry) ? chosen.filter((other) => other !== entry) : [...chosen, entry]);
    else { setValue(entry); setOpen(false); }
  }, [disabled, multiple, chosen, setValue, setOpen]);
  const clearValue = useCallback(() => { if (!disabled) setValue(multiple ? [] : ""); }, [disabled, multiple, setValue]);

  return useMemo(() => ({
    multiple, searchable, disabled, invalid, loading, emptyMessage, filteredItems, selectedItems, value, isSelected, toggleValue, removeValue, clearValue, searchQuery, setSearchQuery, open, setOpen,
  }), [multiple, searchable, disabled, invalid, loading, emptyMessage, filteredItems, selectedItems, value, isSelected, toggleValue, removeValue, clearValue, searchQuery, setSearchQuery, open, setOpen]);
}
