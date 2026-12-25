import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";
import { IconMenu2 } from "@virtari-packages/react-icons";
import { ThemeSwitch } from "@virtari-packages/react-theme-switch";
import { SettingsButton } from "./SettingsButton";
import { themeWave } from "@virtari-packages/react-wave";
import { SettingsDrawer } from "./SettingsDrawer";
import { SiteSearch, SiteSearchButton } from "./SiteSearch";
import { SiteLogo } from "./branding/SiteLogo";
import { NAV_ITEMS } from "./navigation";
import { isComponentPage } from "../site/catalog";
import { useSite } from "../site/useSite";
import type { RadiusMode, Direction, SurfaceChoice } from "../App";
import type { Locale } from "../i18n";

const THEME_WAVE = themeWave();

export type SiteSettings = {
  dark: boolean; onToggleDark: (v: boolean) => void;
  surfaceStyle: SurfaceChoice; onSurfaceStyleChange: (v: SurfaceChoice) => void;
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
  const { t } = useTranslation();
  const { say } = useSite();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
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
        <SiteSearchButton onClick={() => setSearchOpen(true)} />
        <ThemeSwitch className="site-theme" look="sky" effect={THEME_WAVE} size="sm" checked={p.dark} onCheckedChange={p.onToggleDark} aria-label={say("Dark theme", "حالت تیره")} />
        <SettingsButton ref={settingsButton} open={settingsOpen} onClick={() => setSettingsOpen(true)} />
      </div>
    </header>
    <SiteSearch open={searchOpen} onOpenChange={setSearchOpen} activePage={p.activePage} onNavigate={p.onNavigate} />
    <SettingsDrawer surfaceStyle={p.surfaceStyle} onSurfaceStyleChange={p.onSurfaceStyleChange} open={settingsOpen} onOpenChange={setSettingsOpen} dark={p.dark} onDarkChange={p.onToggleDark} radius={p.radius} onRadiusChange={p.onRadiusChange} direction={p.direction} onDirectionChange={p.onDirectionChange} locale={p.locale} onLocaleChange={p.onLocaleChange} animations={p.animations} onAnimationsChange={p.onAnimationsChange} microInteractions={p.microInteractions} onMicroInteractionsChange={p.onMicroInteractionsChange}
      /* The drawer has no trigger of its own, so closing it would leave focus on the page body. */
      onCloseAutoFocus={event => { event.preventDefault(); settingsButton.current?.focus({ preventScroll: true }); }}/>
  </>;
}
