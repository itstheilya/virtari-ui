import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";
import { KbdShortcut } from "@virtari-packages/react-kbd";
import { ariaKeyShortcuts, useKeyboardPlatform } from "@virtari-packages/utils";
import { CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty } from "@virtari-packages/react-command";
import { IconMenu2, IconAdjustmentsHorizontal, IconSearch } from "@virtari-packages/react-icons";
import { ThemeSwitch } from "@virtari-packages/react-theme-switch";
import { SettingsDrawer } from "./SettingsDrawer";
import { SiteLogo } from "./branding/SiteLogo";
import { NAV_ITEMS, getPageIcon } from "./navigation";
import { isComponentPage } from "../site/catalog";
import { useSite } from "../site/useSite";
import type { RadiusMode, Direction, SurfaceStyle } from "../App";
import type { Locale } from "../i18n";

export type SiteSettings = {
  dark: boolean; onToggleDark: (v: boolean) => void;
  surfaceStyle: SurfaceStyle; onSurfaceStyleChange: (v: SurfaceStyle) => void;
  radius: RadiusMode; onRadiusChange: (v: RadiusMode) => void;
  direction: Direction; onDirectionChange: (v: Direction) => void;
  locale: Locale; onLocaleChange: (v: Locale) => void;
  animations: boolean; onAnimationsChange: (v: boolean) => void;
  microInteractions: boolean; onMicroInteractionsChange: (v: boolean) => void;
};

type HeaderProps = SiteSettings & {
  activePage: string; hrefFor: (page: string) => string; onNavigate: (page: string) => void; onToggleSidebar: () => void;
};

/** One header for the landing page, the gallery and the docs. */
export function SiteHeader(p: HeaderProps) {
  const keyboardPlatform = useKeyboardPlatform();
  const { t } = useTranslation();
  const { say } = useSite();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const pageLabel = (path: string) => t(`nav:${path}`, { defaultValue: path });
  const foundation = NAV_ITEMS.find(group => group.groupKey === "groups.foundations")?.items.includes(p.activePage);
  const component = p.activePage === "components" || isComponentPage(p.activePage);
  const guide = !foundation && !component && p.activePage !== "home";
  const links: [string, string, boolean | undefined][] = [
    ["components", say("Components", "کامپوننت‌ها"), component],
    ["colors", say("Foundations", "پایه‌ها"), foundation],
    ["installation", say("Guides", "راهنماها"), guide],
  ];
  return <>
    <a className="docs-skip-link" href="#main" onClick={event => { event.preventDefault(); document.getElementById("main")?.focus(); }}>{say("Skip to content", "رفتن به محتوا")}</a>
    <header className="site-header" data-floats={p.activePage === "home" || undefined}>
      <Button variant="ghost" color="contrast" className="site-menu" aria-label={t("layout.toggleSidebar")} onClick={p.onToggleSidebar}><IconMenu2 size={20}/></Button>
      <a href={p.hrefFor("home")} className="site-logo" aria-label={t("brand.homeLabel")}><SiteLogo /></a>
      <nav aria-label={say("Site", "سایت")}>{links.map(([page, name, current]) => <a key={page} href={p.hrefFor(page)} data-current={current || undefined}>{name}</a>)}</nav>
      <div className="site-tools">
        <Button variant="ghost" color="contrast" className="site-search" onClick={() => setSearchOpen(true)} aria-label={say("Search", "جست‌وجو")} aria-keyshortcuts={ariaKeyShortcuts("mod+k", keyboardPlatform)}><IconSearch size={18}/><span className="site-search-word">{say("Search", "جست‌وجو")}</span><KbdShortcut combo="mod+k" /></Button>
        <ThemeSwitch className="site-theme" look="sky" effect="wave" size="sm" checked={p.dark} onCheckedChange={p.onToggleDark} aria-label={say("Dark theme", "حالت تیره")} />
        <Button ref={settingsButton} variant="ghost" color="contrast" onClick={() => setSettingsOpen(true)} aria-label={t("settings.open")} aria-expanded={settingsOpen}><IconAdjustmentsHorizontal size={18}/></Button>
      </div>
    </header>
    <CommandDialog open={searchOpen} onOpenChange={setSearchOpen} hotkey="mod+k" title={say("Search", "جست‌وجو")} description={say("Find a component or guide.", "یک کامپوننت یا راهنما پیدا کنید.")}>
      <CommandInput placeholder={say("Search components and guides", "جست‌وجوی کامپوننت‌ها و راهنماها")} />
      <CommandList><CommandEmpty>{say("No pages found.", "صفحه‌ای پیدا نشد.")}</CommandEmpty>{NAV_ITEMS.map(group => <CommandGroup key={group.groupKey} heading={t(group.groupKey)}>{group.items.map(path => <CommandItem key={path} leftSection={getPageIcon(path)} value={`${pageLabel(path)} ${path}`} onSelect={() => { p.onNavigate(path); setSearchOpen(false); }}>{pageLabel(path)}</CommandItem>)}</CommandGroup>)}</CommandList>
    </CommandDialog>
    <SettingsDrawer surfaceStyle={p.surfaceStyle} onSurfaceStyleChange={p.onSurfaceStyleChange} open={settingsOpen} onOpenChange={setSettingsOpen} dark={p.dark} onDarkChange={p.onToggleDark} radius={p.radius} onRadiusChange={p.onRadiusChange} direction={p.direction} onDirectionChange={p.onDirectionChange} locale={p.locale} onLocaleChange={p.onLocaleChange} animations={p.animations} onAnimationsChange={p.onAnimationsChange} microInteractions={p.microInteractions} onMicroInteractionsChange={p.onMicroInteractionsChange}
      /* The drawer has no trigger of its own, so closing it would leave focus on the page body. */
      onCloseAutoFocus={event => { event.preventDefault(); settingsButton.current?.focus({ preventScroll: true }); }}/>
  </>;
}
