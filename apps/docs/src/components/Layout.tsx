import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";
import { KbdShortcut } from "@virtari-packages/react-kbd";
import { ariaKeyShortcuts, useKeyboardPlatform } from "@virtari-packages/utils";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@virtari-packages/react-collapsible";
import { CopyButton } from "@virtari-packages/react-copy-button";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty } from "@virtari-packages/react-command";
import { IconMenu2, IconAdjustmentsHorizontal, IconSearch, IconArrowLeft, IconArrowRight, IconCopy, IconSun, IconMoon } from "@virtari-packages/react-icons";
import { toast } from "@virtari-packages/react-toast";
import { SettingsDrawer } from "./SettingsDrawer";
import { Logo } from "./branding/Logo";
import { PreviewPage } from "./Section";
import { NAV_ITEMS, DOC_PATHS, getInstallItem, getPageIcon } from "./navigation";
import { isComponentPage } from "../site/catalog";
import { Facets } from "../site/Facets";
import { Specimen } from "../site/Specimen";
import { SURFACES } from "../site/surfaces";
import { useSite } from "../site/useSite";
import type { RadiusMode, Direction, SurfaceStyle } from "../App";
import type { Locale } from "../i18n";

export type SiteSettings = {
  dark: boolean; onToggleDark: (v: boolean) => void;
  surfaceStyle: SurfaceStyle; onSurfaceStyleChange: (v: SurfaceStyle) => void;
  radius: RadiusMode; onRadiusChange: (v: RadiusMode) => void;
  direction: Direction; onDirectionChange: (v: Direction) => void;
  locale: Locale; onLocaleChange: (v: Locale) => void;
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
    <header className="site-header">
      <Button variant="ghost" color="contrast" className="site-menu" aria-label={t("layout.toggleSidebar")} onClick={p.onToggleSidebar}><IconMenu2 size={20}/></Button>
      <a href={p.hrefFor("home")} className="site-logo" aria-label={t("brand.homeLabel")}><Logo height={28} /></a>
      <nav aria-label={say("Site", "سایت")}>{links.map(([page, name, current]) => <a key={page} href={p.hrefFor(page)} data-current={current || undefined}>{name}</a>)}</nav>
      <div className="site-tools">
        <Button variant="ghost" color="contrast" className="site-search" onClick={() => setSearchOpen(true)} aria-label={say("Search", "جست‌وجو")} aria-keyshortcuts={ariaKeyShortcuts("mod+k", keyboardPlatform)}><IconSearch size={18}/><KbdShortcut combo="mod+k" /></Button>
        <Button variant="ghost" color="contrast" aria-label={p.dark ? say("Switch to light theme", "حالت روشن") : say("Switch to dark theme", "حالت تیره")} onClick={() => p.onToggleDark(!p.dark)}>{p.dark ? <IconSun size={18}/> : <IconMoon size={18}/>}</Button>
        <Button variant="ghost" color="contrast" onClick={() => setSettingsOpen(true)} aria-label={t("settings.open")} aria-expanded={settingsOpen}><IconAdjustmentsHorizontal size={18}/></Button>
      </div>
    </header>
    <CommandDialog open={searchOpen} onOpenChange={setSearchOpen} hotkey="mod+k" title={say("Search", "جست‌وجو")} description={say("Find a component or guide.", "یک کامپوننت یا راهنما پیدا کنید.")}>
      <CommandInput placeholder={say("Search components and guides", "جست‌وجوی کامپوننت‌ها و راهنماها")} />
      <CommandList><CommandEmpty>{say("No pages found.", "صفحه‌ای پیدا نشد.")}</CommandEmpty>{NAV_ITEMS.map(group => <CommandGroup key={group.groupKey} heading={t(group.groupKey)}>{group.items.map(path => <CommandItem key={path} leftSection={getPageIcon(path)} value={`${pageLabel(path)} ${path}`} onSelect={() => { p.onNavigate(path); setSearchOpen(false); }}>{pageLabel(path)}</CommandItem>)}</CommandGroup>)}</CommandList>
    </CommandDialog>
    <SettingsDrawer surfaceStyle={p.surfaceStyle} onSurfaceStyleChange={p.onSurfaceStyleChange} open={settingsOpen} onOpenChange={setSettingsOpen} dark={p.dark} onDarkChange={p.onToggleDark} radius={p.radius} onRadiusChange={p.onRadiusChange} direction={p.direction} onDirectionChange={p.onDirectionChange} locale={p.locale} onLocaleChange={p.onLocaleChange} microInteractions={p.microInteractions} onMicroInteractionsChange={p.onMicroInteractionsChange}/>
  </>;
}

type LayoutProps = Pick<SiteSettings, "surfaceStyle" | "onSurfaceStyleChange" | "locale"> & {
  contentReady: boolean; title: string; description: string; children: ReactNode; sidebar: ReactNode;
  activePage: string; hrefFor: (page: string) => string;
};

export function Layout(p: LayoutProps) {
  const { t } = useTranslation();
  const { say, pick } = useSite();
  const [sections, setSections] = useState<HTMLElement[]>([]);
  const [activeSection, setActiveSection] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const pageIndex = DOC_PATHS.indexOf(p.activePage);
  const previous = pageIndex > 0 ? DOC_PATHS[pageIndex - 1] : undefined;
  const next = pageIndex >= 0 ? DOC_PATHS[pageIndex + 1] : undefined;
  const installItem = getInstallItem(p.activePage);
  const install = `pnpm dlx virtari@latest add ${installItem}`;
  const component = isComponentPage(p.activePage);
  const groupKey = NAV_ITEMS.find(group => group.items.includes(p.activePage))?.groupKey;
  const pageLabel = (path: string) => t(`nav:${path}`, { defaultValue: path });

  useEffect(() => {
    /* The page chunk may still be loading; its headings are only there once it has. */
    if (!p.contentReady) return;
    const headings = Array.from(contentRef.current?.querySelectorAll<HTMLElement>(".docs-section-title") ?? []);
    setSections(headings);
    setActiveSection(0);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let index = 0;
        headings.forEach((heading, i) => { if (heading.getBoundingClientRect().top <= 140) index = i; });
        setActiveSection(index);
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); };
  }, [p.activePage, p.locale, p.contentReady]);

  function goToSection(index: number) {
    const heading = sections[index];
    if (!heading) return;
    heading.tabIndex = -1;
    heading.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    heading.focus({ preventScroll: true });
    setActiveSection(index);
  }

  async function copyPage() {
    try {
      await navigator.clipboard.writeText(`${p.title}\n${p.description}\n\n${contentRef.current?.innerText ?? ""}`);
      toast.success(say("Page copied", "صفحه کپی شد"));
    } catch { toast.error(say("Could not copy. Select the page text to copy it.", "کپی انجام نشد؛ متن صفحه را انتخاب و کپی کنید.")); }
  }

  const sectionLinks = <ul className="docs-toc">{sections.map((heading, index) => (
    <li key={index}><button type="button" aria-current={activeSection === index ? "location" : undefined} onClick={() => goToSection(index)}>{heading.textContent}</button></li>
  ))}</ul>;

  return (
    <div className="docs-workspace">
      {p.sidebar}
      <main id="main" tabIndex={-1} className="docs-main">
        <div className="docs-page-intro">
          {groupKey && <p className="docs-eyebrow">{t(groupKey)}</p>}
          <h1>{p.title}</h1>
          <p className="docs-lead">{p.description}</p>
          <div className="docs-page-actions">
            {installItem && <span className="site-command" dir="ltr"><code>{install}</code><CopyButton text={install} copyLabel={say("Copy install command", "کپی فرمان نصب")} /></span>}
            <Button variant="ghost" color="contrast" leftSection={<IconCopy size={16}/>} onClick={copyPage}>{say("Copy page", "کپی صفحه")}</Button>
          </div>
        </div>
        {component && <div className="docs-stage">
          <Facets />
          <div className="docs-stage-body"><Specimen id={p.activePage} /></div>
          <div className="docs-stage-bar">
            <SegmentedControl size="sm" value={p.surfaceStyle} onValueChange={value => p.onSurfaceStyleChange(value as SurfaceStyle)} aria-label={say("Surface style for every preview", "سبک سطح همهٔ نمونه‌ها")}>
              {SURFACES.map(surface => <SegmentedControlItem key={surface.id} value={surface.id}>{pick(surface.name)}</SegmentedControlItem>)}
            </SegmentedControl>
          </div>
        </div>}
        {sections.length > 1 && <Collapsible className="docs-mobile-toc"><CollapsibleTrigger asChild><Button color="contrast" variant="soft" size="lg" fullWidth>{say("On this page", "در این صفحه")}</Button></CollapsibleTrigger><CollapsibleContent>{sectionLinks}</CollapsibleContent></Collapsible>}
        <PreviewPage value={component ? p.activePage : null}>
          <div className="docs-content" ref={contentRef} key={p.activePage}>{p.children}</div>
        </PreviewPage>
        <nav className="docs-pager" aria-label={say("More pages", "صفحه‌های دیگر")}>
          {previous && <a href={p.hrefFor(previous)}><IconArrowLeft className="docs-directional-icon" size={20}/><span><small>{say("Previous", "قبلی")}</small>{pageLabel(previous)}</span></a>}
          {next && <a href={p.hrefFor(next)} data-next><span><small>{say("Next", "بعدی")}</small>{pageLabel(next)}</span><IconArrowRight className="docs-directional-icon" size={20}/></a>}
        </nav>
      </main>
      <aside className="docs-outline" aria-label={say("Page contents", "فهرست صفحه")}>
        {sections.length > 1 && <><h2>{say("On this page", "در این صفحه")}</h2>{sectionLinks}</>}
      </aside>
    </div>
  );
}
