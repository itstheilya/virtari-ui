import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@virtari-packages/react-collapsible";
import { CopyButton } from "@virtari-packages/react-copy-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { IconArrowLeft, IconArrowRight, IconChevronDown, IconCopy } from "@virtari-packages/react-icons";
import { toast } from "@virtari-packages/react-toast";
import { PreviewPage } from "./Section";
import { NAV_ITEMS, DOC_PATHS, getInstallItem } from "./navigation";
import { isComponentPage } from "../site/catalog";
import { Backdrop } from "../site/Backdrop";
import { Specimen } from "../site/Specimen";
import { SURFACES } from "../site/surfaces";
import { useSite } from "../site/useSite";
import type { SurfaceStyle } from "../App";
import type { SiteSettings } from "./SiteHeader";

type LayoutProps = Pick<SiteSettings, "surfaceStyle" | "onSurfaceStyleChange" | "locale"> & {
  contentReady: boolean; title: string; description: string; children: ReactNode; sidebar: ReactNode;
  activePage: string; hrefFor: (page: string) => string;
};

/** Specimens whose every part brings its own surface. In liquid glass they stand on the picture
 *  itself, because glass over a panel has nothing to bend. */
const FLOATS = new Set(["button", "button-group", "number-input", "otp-input", "select", "segmented-control", "toggle", "language-picker", "tag-input",
  "avatar", "badge", "chip", "card", "kbd", "dialog", "drawer", "alert-dialog", "toast", "command", "header", "bottom-nav", "sidebar", "table", "data-table"]);

const GLASS = new Set<SurfaceStyle>(["glass", "liquid-glass"]);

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
        <header className="docs-page-intro">
          <div className="docs-page-title">
            {groupKey && <p className="docs-eyebrow">{t(groupKey)}</p>}
            <h1>{p.title}</h1>
            <p className="docs-lead">{p.description}</p>
          </div>
          <div className="docs-page-actions">
            {installItem && <span className="site-command" dir="ltr"><code>{install}</code><CopyButton text={install} copyLabel={say("Copy install command", "کپی فرمان نصب")} /></span>}
            <Button variant="ghost" color="contrast" leftSection={<IconCopy size={16}/>} onClick={copyPage}>{say("Copy page", "کپی صفحه")}</Button>
          </div>
        </header>
        {component && <section className="docs-stage" data-floats={FLOATS.has(p.activePage) || undefined}>
          {/* Only glass needs a picture behind it. In the other styles the sample stands on a quiet ground. */}
          {GLASS.has(p.surfaceStyle) && <Backdrop name="glass" />}
          <div className="docs-stage-bar">
            <h2>{say("Live preview", "پیش‌نمایش زنده")}</h2>
            {/* A menu, not a row of tabs: many samples have a row of tabs of their own. */}
            <Select value={p.surfaceStyle} onValueChange={value => p.onSurfaceStyleChange(value as SurfaceStyle)}>
              <SelectTrigger className="docs-stage-style" size="sm" aria-label={say("Surface style for every preview", "سبک سطح همهٔ نمونه‌ها")}><SelectValue /></SelectTrigger>
              <SelectContent>{SURFACES.map(surface => <SelectItem key={surface.id} value={surface.id}>{pick(surface.name)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="docs-stage-body" data-vds-liquid={FLOATS.has(p.activePage) ? undefined : "on"}><Specimen id={p.activePage} /></div>
        </section>}
        {sections.length > 1 && <Collapsible className="docs-mobile-toc"><CollapsibleTrigger asChild><Button color="contrast" variant="soft" size="xl" fullWidth rightSection={<IconChevronDown size={18}/>}>{say("On this page", "در این صفحه")}</Button></CollapsibleTrigger><CollapsibleContent>{sectionLinks}</CollapsibleContent></Collapsible>}
        <PreviewPage value={component ? p.activePage : null}>
          <div className="docs-content" data-loading={p.contentReady ? undefined : ""} ref={contentRef} key={p.activePage}>{p.children}</div>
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
