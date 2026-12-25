import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "@virtari-packages/core";
import "@virtari-packages/tokens";
import { FAQAccordion } from "@virtari-packages/react-accordion";
import "@virtari-packages/react-accordion/styles";
import { BottomNav, BottomNavItem } from "@virtari-packages/react-bottom-nav";
import "@virtari-packages/react-bottom-nav/styles";
import { Carousel, CarouselSlide } from "@virtari-packages/react-carousel";
import "@virtari-packages/react-carousel/styles";
import { Header, HeaderMain } from "@virtari-packages/react-header";
import "@virtari-packages/react-header/styles";
import { isActivePath, Nav, NavGroup, NavItem, NavLabel, NavLink, NavList, NavSubmenu, NavTrigger } from "@virtari-packages/react-nav";
import "@virtari-packages/react-nav/styles";
import { PaginationPages, PaginationRoot } from "@virtari-packages/react-pagination";
import "@virtari-packages/react-pagination/styles";
import { Stepper, StepperStep } from "@virtari-packages/react-stepper";
import "@virtari-packages/react-stepper/styles";
import { ScrollArea } from "@virtari-packages/react-scroll-area";
import "@virtari-packages/react-scroll-area/styles";
import { Sidebar, SidebarTrigger } from "@virtari-packages/react-sidebar";
import "@virtari-packages/react-sidebar/styles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@virtari-packages/react-tabs";
import "@virtari-packages/react-tabs/styles";
import { TreeView, TreeViewItem } from "../../../packages/react-tree-view/src/index";
import "../../../packages/react-tree-view/src/TreeView.css";

const wait = (ms = 80) => new Promise(resolve => setTimeout(resolve, ms));
const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const key = (target: Element, value: string) => target.dispatchEvent(new KeyboardEvent("keydown", { key: value, code: value, bubbles: true, cancelable: true }));
const touch = (target: Element, type: string, x: number) => {
  const point = new Touch({ identifier: 1, target, clientX: x, clientY: 10 });
  target.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === "touchend" ? [] : [point], changedTouches: [point] }));
};

const hostile = "</script><b>";
let endReached = 0;
let triggerClicks = 0;
let carouselInit = 0;
let openChanges: boolean[] = [];

function Feed() {
  const [rows, setRows] = useState(12);
  const [, rerender] = useState(0);
  return <div>
    <button id="feed-rerender" onClick={() => rerender(n => n + 1)}>Rerender</button>
    <button id="feed-append" onClick={() => setRows(n => n + 1)}>Append</button>
    <ScrollArea id="feed" style={{ blockSize: 100 }} endThreshold={200} onEndReached={() => { endReached++; }}>
      {Array.from({ length: rows }, (_, i) => <p key={i} style={{ blockSize: 40, margin: 0 }}>Row {i + 1}</p>)}
    </ScrollArea>
  </div>;
}

function Case({ title, dir, children }: { title: string; dir?: "ltr" | "rtl"; children: ReactNode }) {
  return <section dir={dir} style={{ border: "1px solid var(--vds-color-border)", padding: 12, inlineSize: 320 }}><h2 style={{ fontSize: 14 }}>{title}</h2>{children}</section>;
}

function App() {
  const [report, setReport] = useState("Checking…");
  const [tick, setTick] = useState(0);
  useEffect(() => { void (async () => {
    await document.fonts.ready; await wait(300);
    const lines: string[] = [];
    const check = (label: string, ok: boolean) => lines.push(`${ok ? "PASS" : "FAIL"} ${label}`);

    // Tree view
    const item = (id: string) => $(`#tree [data-node="${id}"]`);
    const stops = () => document.querySelectorAll('#tree [tabindex="0"]').length;
    check("tree: one tab stop", stops() === 1);
    check("tree: focusable element is the treeitem", $('#tree [tabindex="0"]').getAttribute("role") === "treeitem");
    item("src").focus(); key(document.activeElement!, "ArrowRight"); await wait();
    check("tree: ArrowRight expands", item("src").getAttribute("aria-expanded") === "true");
    key(document.activeElement!, "ArrowRight"); await wait();
    check("tree: ArrowRight enters the open group", document.activeElement === item("app"));
    key(document.activeElement!, "ArrowDown"); await wait();
    check("tree: ArrowDown skips a disabled row", document.activeElement === item("readme"));
    key(document.activeElement!, "ArrowUp"); await wait();
    key(document.activeElement!, "ArrowLeft"); await wait();
    check("tree: ArrowLeft returns to the parent", document.activeElement === item("src"));
    key(document.activeElement!, "End"); await wait();
    check("tree: End moves to the last row", document.activeElement === item("readme"));
    key(document.activeElement!, " "); await wait();
    check("tree: Space selects only the focused row", item("readme").getAttribute("aria-selected") === "true" && item("src").getAttribute("aria-selected") === "false");
    check("tree: roving tab stop follows focus", stops() === 1 && item("readme").tabIndex === 0);
    check("tree: branch name excludes its children", document.getElementById(item("src").getAttribute("aria-labelledby") ?? "")?.textContent === "src");
    check("tree: empty child list is a leaf", !item("readme").hasAttribute("aria-expanded"));
    const rtlRoot = $('#tree-rtl [role="treeitem"]');
    rtlRoot.focus(); key(rtlRoot, "ArrowLeft"); await wait();
    check("tree: RTL ArrowLeft expands", rtlRoot.getAttribute("aria-expanded") === "true");

    // Scroll area
    const wheelView = $("#wheel-rtl .vds-scroll-area-viewport");
    const wheel = new WheelEvent("wheel", { deltaY: 60, bubbles: true, cancelable: true });
    wheelView.dispatchEvent(wheel);
    check("scroll area: wheel advances an RTL row", wheel.defaultPrevented && wheelView.scrollLeft < -30);
    const wheelBack = new WheelEvent("wheel", { deltaY: -30, bubbles: true, cancelable: true });
    const before = wheelView.scrollLeft; wheelView.dispatchEvent(wheelBack);
    check("scroll area: wheel returns in RTL", wheelBack.defaultPrevented && wheelView.scrollLeft > before);
    const ltrIcon = $("#ltr-in-rtl .vds-scroll-area-arrow svg");
    check("scroll area: explicit LTR keeps its arrow direction", getComputedStyle(ltrIcon).transform === "none");
    const feedView = $("#feed .vds-scroll-area-viewport") ?? $("#feed");
    const view = feedView.matches(".vds-scroll-area-viewport") ? feedView : feedView.querySelector<HTMLElement>(".vds-scroll-area-viewport")!;
    view.scrollTop = view.scrollHeight; await wait(150);
    const reached = endReached;
    $("#feed-rerender").click(); await wait(150); $("#feed-rerender").click(); await wait(150);
    check("scroll area: rerender does not repeat onEndReached", reached === 1 && endReached === 1);
    $("#feed-append").click(); await wait(200);
    check("scroll area: appended rows still inside the threshold load again", endReached === 2);
    const copies = document.querySelectorAll<HTMLAnchorElement>("#ticker a");
    check("scroll area: repeated marquee links are not tab stops", copies.length === 2 && copies[0].tabIndex === 0 && copies[1].tabIndex === -1);

    // Accordion and bottom nav
    check("faq: JSON-LD cannot close its script element", !/<\/script/i.test($('#faq script').textContent!) && JSON.parse($('#faq script').textContent!).mainEntity[0].name === hostile);
    check("bottom nav: startsWith respects path segments", !$("#bn-foo").hasAttribute("aria-current") && $("#bn-foobar").getAttribute("aria-current") === "page");
    check("bottom nav: root link is not always current", !$("#bn-home").hasAttribute("aria-current"));
    const unread = [...document.querySelectorAll("#bn-foobar .vds-sr-only")].find(node => node.textContent?.includes("unread"));
    check("bottom nav: unread count is exposed", !!unread && !unread.closest('[aria-hidden="true"]'));
    const glyph = $("#bn-foobar .vds-bottom-nav__icon").getBoundingClientRect(), svg = $("#bn-foobar svg").getBoundingClientRect();
    check("bottom nav: icon fills its slot", glyph.width > 0 && Math.abs(glyph.width - svg.width) < 1);

    // Nav
    check("nav: root link is current only at root", !isActivePath("/", "/docs", "startsWith") && isActivePath("/", "/", "startsWith") && isActivePath("/docs", "/docs/a", "startsWith"));
    const groupId = $("#nav-group").getAttribute("aria-labelledby"); setTick(1); await wait();
    check("nav: group ids are stable across renders", !!groupId && $("#nav-group").getAttribute("aria-labelledby") === groupId);
    const inline = $("#nav-inline");
    inline.click(); await wait();
    check("nav: trigger onClick keeps the disclosure working", triggerClicks === 1 && inline.getAttribute("aria-expanded") === "true");
    $("#nav-prevented").click(); await wait();
    check("nav: prevented trigger click stays closed", $("#nav-prevented").getAttribute("aria-expanded") === "false");
    const pop = $("#nav-popover");
    check("nav: closed popover has no dangling aria-controls", !pop.hasAttribute("aria-controls"));
    pop.click(); await wait(250);
    const panel = document.getElementById(pop.getAttribute("aria-controls") ?? "missing");
    check("nav: popover click reports one change", openChanges.length === 1 && openChanges[0]);
    check("nav: RTL popover opens toward inline end", !!panel && panel.getBoundingClientRect().right <= pop.getBoundingClientRect().left);
    check("nav: portaled popover keeps the nav direction", !!panel && getComputedStyle(panel).direction === "rtl");
    pop.click(); await wait(250);
    check("nav: second click closes", pop.getAttribute("aria-expanded") === "false");

    // Sidebar, header, carousel, tabs
    $("#side-prevented").click(); await wait();
    check("sidebar: prevented trigger click does not collapse", !$("#sidebar").hasAttribute("data-collapsed"));
    const chevron = (id: string) => new DOMMatrix(getComputedStyle($(`#${id} .vds-sidebar-trigger__chevron`)).transform).a > 0;
    check("sidebar: chevron points at the owning edge", chevron("chev-ltr-start") && !chevron("chev-ltr-end") && !chevron("chev-rtl-start") && chevron("chev-rtl-end"));
    check("carousel: consumer onBeforeInit runs", carouselInit === 1);
    $<HTMLButtonElement>("#carousel .vds-carousel-nav--next").click(); await wait(500);
    check("carousel: navigation survives a consumer onBeforeInit", $("#carousel .swiper-slide-active").textContent === "Two");
    const manual = $("#swipe [role=tabpanel][data-state=active]");
    touch(manual, "touchstart", 200); touch(manual, "touchmove", 150); touch(manual, "touchend", 100); await wait();
    check("tabs: swipe activates in manual mode", $("#swipe [role=tab][data-state=active]").textContent === "Two");

    const scroller = $("#header-scroller"), row = $("#header-scroller .vds-header__row");
    scroller.scrollTop = 300; await wait(120); scroller.scrollTop = 500; await wait(500);
    check("header: smart row hides on scroll down", row.dataset.hidden === "true" && row.getBoundingClientRect().bottom <= scroller.getBoundingClientRect().top + 1);
    row.querySelector<HTMLElement>("input")!.focus({ preventScroll: true }); await wait(500);
    check("header: keyboard focus reveals a hidden row", row.getBoundingClientRect().top >= scroller.getBoundingClientRect().top - 1);

    // Translatable names
    const pageNames = (id: string) => [...document.querySelectorAll(`#${id} .vds-pagination-page-button`)].map(node => node.getAttribute("aria-label")).join("|");
    check("pagination: page buttons keep their default names", pageNames("pages") === "Page 1|Page 2|Page 3");
    check("pagination: page buttons take translated names", pageNames("pages-fa") === "صفحه 1|صفحه 2|صفحه 3");
    const stepText = (id: string) => [...document.querySelectorAll(`#${id} .vds-stepper-label`)].map(node => node.textContent).join("|");
    check(`stepper: complete and error states are in the text (${stepText("steps")})`, stepText("steps") === "Account, Completed|Payment, Error|Review");
    check(`stepper: state text can be translated (${stepText("steps-fa")})`, stepText("steps-fa") === "حساب, انجام شد|پرداخت, خطا|بازبینی");
    const hidden = $("#steps .vds-stepper-sr").getBoundingClientRect();
    check("stepper: state text takes no room", hidden.width <= 1 && hidden.height <= 1);

    setReport(`${lines.filter(line => line.startsWith("PASS")).length}/${lines.length} passed\n${lines.join("\n")}`);
  })().catch(error => setReport(`FAIL ${String(error)}`)); }, []);

  const Glyph = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /></svg>;
  const chips = Array.from({ length: 20 }, (_, i) => <span key={i} style={{ display: "inline-block", inlineSize: 80 }}>Item {i + 1}</span>);
  const wide = <div style={{ inlineSize: 1600 }}>{chips}</div>;
  return <main style={{ padding: 24, color: "var(--vds-color-text)" }}>
    <h1>Navigation components regression</h1>
    <pre id="results" style={{ whiteSpace: "pre-wrap" }}>{report}</pre>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      <Case title="Tree"><TreeView id="tree" aria-label="Files" selectionMode="single">
        <TreeViewItem id="src" label="src" data-node="src"><TreeViewItem id="app" label="App.tsx" data-node="app" /><TreeViewItem id="lock" label="lock" data-node="lock" disabled /></TreeViewItem>
        <TreeViewItem id="readme" label="README" data-node="readme">{[]}</TreeViewItem>
      </TreeView></Case>
      <Case title="RTL tree" dir="rtl"><TreeView id="tree-rtl" aria-label="پوشه‌ها"><TreeViewItem id="r" label="ریشه"><TreeViewItem id="c" label="فرزند" /></TreeViewItem></TreeView></Case>
      <Case title="RTL wheel" dir="rtl"><div id="wheel-rtl"><ScrollArea orientation="horizontal">{wide}</ScrollArea></div></Case>
      <Case title="LTR in RTL" dir="rtl"><div id="ltr-in-rtl"><ScrollArea dir="ltr" orientation="horizontal" arrows mask>{wide}</ScrollArea></div></Case>
      <Case title="Feed"><Feed /></Case>
      <Case title="Marquee"><div id="ticker"><ScrollArea orientation="horizontal" marquee><a href="#one">Sponsor</a></ScrollArea></div></Case>
      <Case title="FAQ"><div id="faq"><FAQAccordion items={[{ id: "x", question: hostile, answer: "a", answerText: "a" }]} /></div></Case>
      <Case title="Group"><Nav><NavGroup id="nav-group" label={`Group ${tick}`}><NavList /></NavGroup></Nav></Case>
      <Case title="Pagination"><PaginationRoot id="pages" page={0} pageSize={10} total={30} onPageChange={() => {}}><PaginationPages /></PaginationRoot>
        <PaginationRoot id="pages-fa" page={0} pageSize={10} total={30} onPageChange={() => {}}><PaginationPages pageLabel={page => `صفحه ${page}`} /></PaginationRoot></Case>
      <Case title="Stepper"><Stepper id="steps" activeStep={2}><StepperStep label="Account" /><StepperStep label="Payment" status="error" /><StepperStep label="Review" /></Stepper>
        <Stepper id="steps-fa" activeStep={2} completeLabel="انجام شد" errorLabel="خطا"><StepperStep label="حساب" /><StepperStep label="پرداخت" status="error" /><StepperStep label="بازبینی" /></Stepper></Case>
      <Case title="Bottom nav"><BottomNav position="static" currentPath="/foobar" matchStrategy="startsWith">
        <BottomNavItem id="bn-home" href="/" icon={<Glyph />} label="Home" /><BottomNavItem id="bn-foo" href="/foo" icon={<Glyph />} label="Foo" /><BottomNavItem id="bn-foobar" href="/foobar" icon={<Glyph />} label="Foobar" badge={5} />
      </BottomNav></Case>
      <Case title="Nav"><Nav submenu="inline"><NavList>
        <NavItem><NavTrigger id="nav-inline" onClick={() => { triggerClicks++; }}><NavLabel>Inline</NavLabel></NavTrigger><NavSubmenu><NavList><NavItem><NavLink href="#a">A</NavLink></NavItem></NavList></NavSubmenu></NavItem>
        <NavItem><NavTrigger id="nav-prevented" onClick={event => event.preventDefault()}><NavLabel>Prevented</NavLabel></NavTrigger><NavSubmenu>Hidden</NavSubmenu></NavItem>
      </NavList></Nav></Case>
      <Case title="RTL popover nav" dir="rtl"><div style={{ inlineSize: 80 }}><Nav submenu="popover"><NavList>
        <NavItem onOpenChange={open => { openChanges.push(open); }}><NavTrigger id="nav-popover"><NavLabel>منو</NavLabel></NavTrigger><NavSubmenu><NavList><NavItem><NavLink href="#b">ب</NavLink></NavItem></NavList></NavSubmenu></NavItem>
      </NavList></Nav></div></Case>
      <Case title="Sidebar"><div style={{ blockSize: 60 }}><Sidebar id="sidebar" shortcut={false} blockSize="60px"><SidebarTrigger id="side-prevented" onClick={event => event.preventDefault()} /></Sidebar></div></Case>
      {(["ltr", "rtl"] as const).flatMap(dir => (["start", "end"] as const).map(side => <Case key={dir + side} title={`${dir} ${side}`} dir={dir}><Sidebar id={`chev-${dir}-${side}`} side={side} shortcut={false} blockSize="60px"><SidebarTrigger /></Sidebar></Case>))}
      <Case title="Carousel"><div id="carousel"><Carousel navigation onBeforeInit={() => { carouselInit++; }}><CarouselSlide>One</CarouselSlide><CarouselSlide>Two</CarouselSlide></Carousel></div></Case>
      <Case title="Manual swipe"><div id="swipe"><Tabs defaultValue="one" activationMode="manual" swipeable><TabsList><TabsTrigger value="one">One</TabsTrigger><TabsTrigger value="two">Two</TabsTrigger></TabsList><TabsContent value="one">First</TabsContent><TabsContent value="two">Second</TabsContent></Tabs></div></Case>
      <Case title="Smart header"><div id="header-scroller" style={{ blockSize: 160, overflowY: "auto" }}><Header><HeaderMain sticky="smart"><input aria-label="Search" /></HeaderMain></Header><div style={{ blockSize: 1200 }}>Page</div></div></Case>
    </div>
  </main>;
}
createRoot(document.getElementById("root")!).render(<App />);
