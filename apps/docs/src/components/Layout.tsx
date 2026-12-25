import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@virtari-packages/react-collapsible";
import { CopyButton } from "@virtari-packages/react-copy-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { IconArrowLeft, IconArrowRight, IconChevronDown, IconCopy } from "@virtari-packages/react-icons";
import { toast } from "@virtari-packages/react-toast";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Skeleton, SkeletonGroup } from "@virtari-packages/react-skeleton";
import { PreviewPage } from "./Section";
import { NativeReference } from "./NativeReference";
import { NativeInstallation } from "./NativeInstallation";
import { NAV_ITEMS, DOC_PATHS, getInstallItem } from "./navigation";
import { isComponentPage } from "../site/catalog";
import { Backdrop } from "../site/Backdrop";
import { Specimen } from "../site/Specimen";
import { GLASS, SURFACE_CHOICES } from "../site/surfaces";
import { NATIVE_INSTEAD, NATIVE_ONLY, hasNative, useNativeDoc, type Platform } from "../site/platform";
import { useSite } from "../site/useSite";
import type { SurfaceChoice } from "../App";
import type { SiteSettings } from "./SiteHeader";

type LayoutProps = Pick<SiteSettings, "surfaceStyle" | "onSurfaceStyleChange" | "locale"> & {
  title: string; description: string; children: ReactNode; arrival: ReactNode;
  platform: Platform; onPlatformChange: (platform: Platform) => void;
  activePage: string; hrefFor: (page: string) => string;
};

/** Specimens whose every part brings its own surface. In liquid glass they stand on the picture
 *  itself, because glass over a panel has nothing to bend. */
const FLOATS = new Set(["button", "button-group", "number-input", "otp-input", "select", "segmented-control", "toggle", "language-picker", "tag-input",
  "avatar", "badge", "chip", "card", "kbd", "dialog", "drawer", "alert-dialog", "toast", "command", "header", "bottom-nav", "sidebar", "table", "data-table"]);

/** Guides that show code for both platforms, next to the component pages. */
const TWO_SIDED = new Set(["installation", "layout", "composition", "icons"]);

export function Layout(p: LayoutProps) {
  const { t } = useTranslation();
  const { say, pick } = useSite();
  const [sections, setSections] = useState<HTMLElement[]>([]);
  const [activeSection, setActiveSection] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const pageIndex = DOC_PATHS.indexOf(p.activePage);
  const previous = pageIndex > 0 ? DOC_PATHS[pageIndex - 1] : undefined;
  const next = pageIndex >= 0 ? DOC_PATHS[pageIndex + 1] : undefined;
  const component = isComponentPage(p.activePage);
  const guide = p.activePage === "installation";
  /* The reader's platform holds from page to page. A component that only has the other one shows that, and says so. */
  const sided = component || TWO_SIDED.has(p.activePage);
  const onReact = !NATIVE_ONLY.has(p.activePage);
  const onNative = guide || hasNative(p.activePage);
  const native = sided && onNative && (p.platform === "react-native" || !onReact);
  const doc = useNativeDoc(p.activePage, native && !guide);
  const installItem = native ? doc?.item : getInstallItem(p.activePage);
  const install = `pnpm dlx virtari@latest add ${installItem}`;
  const instead = NATIVE_INSTEAD[p.activePage];
  const groupKey = NAV_ITEMS.find(group => group.items.includes(p.activePage))?.groupKey;
  const pageLabel = (path: string) => t(`nav:${path}`, { defaultValue: path });

  useEffect(() => {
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
  }, [p.activePage, p.locale, native, doc]);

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
    <>
      <main id="main" tabIndex={-1} className="docs-main">
        <header className="docs-page-intro">
          <div className="docs-page-title">
            {groupKey && <p className="docs-eyebrow">{t(groupKey)}</p>}
            <h1>{p.title}</h1>
            <p className="docs-lead">{p.description}</p>
          </div>
          {sided && (onReact && onNative
            ? <SegmentedControl className="docs-platform" value={p.platform} onValueChange={value => p.onPlatformChange(value as Platform)} aria-label={say("Platform of the code", "پلتفرم کدها")} dir="ltr">
                <SegmentedControlItem value="react">React</SegmentedControlItem>
                <SegmentedControlItem value="react-native">React Native</SegmentedControlItem>
              </SegmentedControl>
            : <p className="docs-platform-note">
                <Badge variant="soft" color={onReact ? "neutral" : "primary"}>{onReact ? say("React only", "فقط React") : say("React Native only", "فقط React Native")}</Badge>
                {onReact && instead && <span>{say("In React Native, use ", "در React Native از این استفاده کنید: ")}<a href={p.hrefFor(instead)}>{pageLabel(instead)}</a></span>}
              </p>)}
          <div className="docs-page-actions">
            {installItem && <span className="site-command" dir="ltr"><code>{install}</code><CopyButton text={install} copyLabel={say("Copy install command", "کپی فرمان نصب")} /></span>}
            <Button variant="ghost" color="contrast" leftSection={<IconCopy size={16}/>} onClick={copyPage}>{say("Copy page", "کپی صفحه")}</Button>
          </div>
          {native && !guide && <p className="docs-platform-note">{say("First component in this app?", "اولین کامپوننت این اپ است؟")} <a href={p.hrefFor("installation")}>{say("Set up React Native first", "اول React Native را راه‌اندازی کنید")}</a></p>}
        </header>
        {component && onReact && <section className="docs-stage" data-floats={FLOATS.has(p.activePage) || undefined}>
          {/* Only glass needs a picture behind it. In the other styles the sample stands on a quiet ground. */}
          {GLASS.has(p.surfaceStyle) && <Backdrop name="glass" />}
          <div className="docs-stage-bar">
            <h2>{native ? say("Live web preview", "پیش‌نمایش زندهٔ وب") : say("Live preview", "پیش‌نمایش زنده")}</h2>
            {/* A menu, not a row of tabs: many samples have a row of tabs of their own. */}
            <Select value={p.surfaceStyle} onValueChange={value => p.onSurfaceStyleChange(value as SurfaceChoice)}>
              <SelectTrigger className="docs-stage-style" size="sm" aria-label={say("Surface style for every preview", "سبک سطح همهٔ نمونه‌ها")}><SelectValue /></SelectTrigger>
              <SelectContent>{SURFACE_CHOICES.map(surface => <SelectItem key={surface.id} value={surface.id}>{pick(surface.name)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="docs-stage-body" data-vds-liquid={FLOATS.has(p.activePage) ? undefined : "on"}><Specimen id={p.activePage} /></div>
        </section>}
        {sections.length > 1 && <Collapsible className="docs-mobile-toc"><CollapsibleTrigger asChild><Button color="contrast" variant="soft" size="xl" fullWidth rightSection={<IconChevronDown size={18}/>}>{say("On this page", "در این صفحه")}</Button></CollapsibleTrigger><CollapsibleContent>{sectionLinks}</CollapsibleContent></Collapsible>}
        <PreviewPage value={component && !native ? p.activePage : null}>
          <div className="docs-content" ref={contentRef} key={`${p.activePage} ${native}`}>
            {!native ? p.children : guide ? <NativeInstallation /> : doc ? <NativeReference doc={doc} /> : <SkeletonGroup aria-busy="true"><Skeleton width="30%" height={28} /><Skeleton height={240} /></SkeletonGroup>}
            {/* The page has not arrived while its React Native side is still on the way. */}
            {(!native || guide || doc) && p.arrival}
          </div>
        </PreviewPage>
        <nav className="docs-pager" aria-label={say("More pages", "صفحه‌های دیگر")}>
          {previous && <a href={p.hrefFor(previous)}><IconArrowLeft className="docs-directional-icon" size={20}/><span><small>{say("Previous", "قبلی")}</small>{pageLabel(previous)}</span></a>}
          {next && <a href={p.hrefFor(next)} data-next><span><small>{say("Next", "بعدی")}</small>{pageLabel(next)}</span><IconArrowRight className="docs-directional-icon" size={20}/></a>}
        </nav>
      </main>
      <aside className="docs-outline" aria-label={say("Page contents", "فهرست صفحه")}>
        {sections.length > 1 && <><h2>{say("On this page", "در این صفحه")}</h2>{sectionLinks}</>}
      </aside>
    </>
  );
}
