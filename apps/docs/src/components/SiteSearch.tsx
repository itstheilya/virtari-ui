import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";
import { Kbd, KbdShortcut } from "@virtari-packages/react-kbd";
import { ariaKeyShortcuts, useKeyboardPlatform } from "@virtari-packages/utils";
import { CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty, CommandFooter } from "@virtari-packages/react-command";
import { IconArrowDown, IconArrowUp, IconCornerDownLeft, IconSearch, IconX } from "@virtari-packages/react-icons";
import { DOC_PATHS, NAV_ITEMS, getPageIcon } from "./navigation";
import { useSite } from "../site/useSite";

const RECENT_KEY = "virtari.docs.recent";
const RECENT_COUNT = 4;

function readRecent(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((path): path is string => DOC_PATHS.includes(path)) : [];
  } catch { return []; }
}

/** The pages opened last, newest first. The page being read is remembered but not offered. */
function useRecentPages(activePage: string) {
  const [recent, setRecent] = useState(readRecent);
  useEffect(() => {
    if (!DOC_PATHS.includes(activePage)) return;
    setRecent(current => {
      const next = [activePage, ...current.filter(path => path !== activePage)].slice(0, RECENT_COUNT + 1);
      try { window.localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* storage disabled */ }
      return next;
    });
  }, [activePage]);
  return recent.filter(path => path !== activePage).slice(0, RECENT_COUNT);
}

/** Opens the search. A field in shape on a wide screen, an icon on a phone. */
export function SiteSearchButton({ onClick }: { onClick: () => void }) {
  const { say } = useSite();
  const platform = useKeyboardPlatform();
  return (
    <Button variant="ghost" color="contrast" className="site-search" onClick={onClick} aria-label={say("Search", "جست‌وجو")} aria-haspopup="dialog" aria-keyshortcuts={ariaKeyShortcuts("mod+k", platform)}>
      <IconSearch size={18} />
      <span className="site-search-text">{say("Search", "جست‌وجو")}</span>
      <KbdShortcut combo="mod+k" />
    </Button>
  );
}

type SiteSearchProps = { open: boolean; onOpenChange: (open: boolean) => void; activePage: string; onNavigate: (page: string) => void };

export function SiteSearch({ open, onOpenChange, activePage, onNavigate }: SiteSearchProps) {
  const { t } = useTranslation();
  const { say } = useSite();
  const [query, setQuery] = useState("");
  const recent = useRecentPages(activePage);
  const searching = query.trim() !== "";
  const pageLabel = (path: string) => t(`nav:${path}`, { defaultValue: path });

  function change(next: boolean) {
    if (next) setQuery("");
    onOpenChange(next);
  }
  function follow(path: string) {
    onNavigate(path);
    onOpenChange(false);
  }
  /* cmdk tells items apart by value, so a page listed twice needs two. */
  const item = (path: string, prefix = "") => (
    <CommandItem key={prefix + path} value={`${prefix}${pageLabel(path)} ${path}`} onSelect={() => follow(path)}
      leftSection={<span className="site-search-icon">{getPageIcon(path)}</span>}
      rightSection={<IconCornerDownLeft className="site-search-enter" size={16} aria-hidden="true" />}>{pageLabel(path)}</CommandItem>
  );

  return (
    <CommandDialog open={open} onOpenChange={change} hotkey="mod+k" className="site-search-dialog" title={say("Search", "جست‌وجو")} description={say("Find a component or guide.", "یک کامپوننت یا راهنما پیدا کنید.")}>
      <CommandInput value={query} onValueChange={setQuery} placeholder={say("Search components and guides", "جست‌وجوی کامپوننت‌ها و راهنماها")}
        leftSection={<IconSearch size={20} />}
        rightSection={<Button variant="ghost" color="contrast" size="sm" aria-label={say("Close search", "بستن جست‌وجو")} onClick={() => onOpenChange(false)}><IconX size={18} /></Button>} />
      <CommandList>
        <CommandEmpty>
          <span className="site-search-empty">
            <strong>{say(`Nothing found for “${query.trim()}”`, `برای «${query.trim()}» چیزی پیدا نشد`)}</strong>
            <span>{say("Try a shorter word, such as “input”.", "یک کلمهٔ کوتاه‌تر امتحان کنید، مثل «ورودی».")}</span>
          </span>
        </CommandEmpty>
        {!searching && recent.length > 0 && <CommandGroup heading={say("Recent", "اخیر")}>{recent.map(path => item(path, "recent "))}</CommandGroup>}
        {NAV_ITEMS.map(group => <CommandGroup key={group.groupKey} heading={t(group.groupKey)}>{group.items.map(path => item(path))}</CommandGroup>)}
      </CommandList>
      <CommandFooter className="site-search-keys" aria-hidden="true">
        <span><Kbd><IconArrowUp size={12} /></Kbd><Kbd><IconArrowDown size={12} /></Kbd>{say("Move", "حرکت")}</span>
        <span><Kbd><IconCornerDownLeft size={12} /></Kbd>{say("Open", "باز کردن")}</span>
        <span><Kbd>Esc</Kbd>{say("Close", "بستن")}</span>
      </CommandFooter>
    </CommandDialog>
  );
}
