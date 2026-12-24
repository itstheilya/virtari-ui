import { useMemo, type Ref } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { useField, type FieldControlProps } from "@virtari-packages/native-core";
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxOptions, ComboboxTrigger, foldText,
  type ComboboxItemData, type SelectAppearance, type SelectSize,
} from "@virtari-packages/native-select";
import { useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { LanguageName, LanguagePickerOption, type UiLocale } from "./LanguageName";
import { TRIGGER } from "./LanguagePicker.tokens";
import { languages, resolveLanguage, type LanguageEntry } from "./languages";

export type LocaleTag = string;

export interface LanguagePickerProps extends FieldControlProps {
  value?: LocaleTag;
  defaultValue?: LocaleTag;
  onChange?: (locale: LocaleTag) => void;
  /** Only these, in this order. Pass the languages your app is translated into. */
  locales?: readonly LocaleTag[];
  /** Moved to the top. */
  preferredLocales?: readonly LocaleTag[];
  size?: SelectSize;
  appearance?: SelectAppearance;
  /** Adds each language's name in its own script. Default true. */
  showNativeName?: boolean;
  /** Language of the picker itself: names and built-in words. Follows the device by default. */
  uiLocale?: UiLocale;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  /** Heading of the sheet. The field's label by default. */
  title?: string;
  description?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const WORDS: Record<UiLocale, { select: string; search: string; empty: string; close: string }> = {
  en: { select: "Select language", search: "Search languages", empty: "No matching language", close: "Close" },
  fa: { select: "انتخاب زبان", search: "جست‌وجوی زبان", empty: "زبانی یافت نشد", close: "بستن" },
  ar: { select: "اختر اللغة", search: "ابحث عن لغة", empty: "لم يتم العثور على لغة", close: "إغلاق" },
};

function deviceLocale(): UiLocale {
  const language = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2);
  return language === "fa" || language === "ar" ? language : "en";
}

/** The whole table in the alphabet of the picker's own language. */
function inOrder(ui: UiLocale): LanguageEntry[] {
  if (ui === "en") return [...languages];
  const { compare } = new Intl.Collator(ui);
  return [...languages].sort((a, b) => compare(a.names[ui], b.names[ui]));
}

function arrange(only: readonly LocaleTag[] | undefined, first: readonly LocaleTag[] | undefined, ui: UiLocale): LanguageEntry[] {
  const all = only?.length ? only.map((locale) => { const entry = resolveLanguage(locale); return entry && { ...entry, locale }; }).filter((entry) => entry !== null) : inOrder(ui);
  if (!first?.length) return all;
  const rank = new Map(first.map((locale, index) => [locale, index]));
  const at = (entry: LanguageEntry) => rank.get(entry.locale) ?? first.length;
  return all.sort((a, b) => at(a) - at(b));
}

/** Search finds a language by its name in English, Persian, Arabic or itself, and by its tag. */
const matches = (item: ComboboxItemData, query: string) => (item.words as string).includes(foldText(query));

/** Chooses a language in a sheet with search. Changing the app's language is up to the app. */
export function LanguagePicker({
  value: given, defaultValue = "", onChange, locales, preferredLocales, size = "md", appearance, showNativeName = true, uiLocale, open, onOpenChange,
  placeholder, title, description, searchPlaceholder, emptyMessage, closeLabel, invalid, disabled, accessibilityLabel, ...props
}: LanguagePickerProps) {
  const ui = useMemo(() => uiLocale ?? deviceLocale(), [uiLocale]);
  const words = WORDS[ui];
  const field = useField();
  const [value, setValue] = useControllableState({ value: given, defaultValue, onChange });
  const items = useMemo(() => arrange(locales, preferredLocales, ui).map((entry) => ({
    value: entry.locale,
    label: entry.names[ui],
    entry,
    words: foldText([entry.english, entry.native, entry.names.fa, entry.names.ar, entry.locale].join(" ")),
  })), [locales, preferredLocales, ui]);
  const look = showNativeName ? TRIGGER[size] : { ...TRIGGER[size], native: null };
  const name = accessibilityLabel ?? field?.label ?? words.select;

  return (
    <Combobox items={items} value={value} onValueChange={(next) => setValue(next as string)} filter={matches} size={size} appearance={appearance} open={open} onOpenChange={onOpenChange}>
      <ComboboxTrigger
        {...props}
        accessibilityLabel={name}
        invalid={invalid}
        disabled={disabled}
        placeholder={placeholder ?? words.select}
        renderValue={(item) => { const entry = resolveLanguage(item.value); return entry ? <LanguageName entry={entry} uiLocale={ui} look={look} /> : item.label; }}
      />
      <ComboboxContent title={title ?? name} description={description} closeLabel={closeLabel ?? words.close}>
        <ComboboxInput placeholder={searchPlaceholder ?? words.search} />
        <ComboboxList>
          <ComboboxOptions>
            {(item) => <ComboboxItem key={item.value} value={item.value}><LanguagePickerOption entry={item.entry as LanguageEntry} showNative={showNativeName} uiLocale={ui} /></ComboboxItem>}
          </ComboboxOptions>
          <ComboboxEmpty>{emptyMessage ?? words.empty}</ComboboxEmpty>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
