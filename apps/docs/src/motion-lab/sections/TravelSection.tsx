import { useState, type MouseEvent } from "react";
import { BottomNav, BottomNavItem, type BottomNavVariant } from "@virtari-packages/react-bottom-nav";
import { Breadcrumb } from "@virtari-packages/react-breadcrumb";
import { Button } from "@virtari-packages/react-button";
import { Header, HeaderRow, HeaderSection } from "@virtari-packages/react-header";
import {
  IconBell, IconCalendar, IconFolder, IconHome, IconLayoutKanban, IconList, IconNotes, IconSettings, IconWallet,
} from "@virtari-packages/react-icons";
import { Nav, NavItem, NavList, NavSubmenu } from "@virtari-packages/react-nav";
import { PaginationDefault } from "@virtari-packages/react-pagination";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Sidebar, SidebarBody, SidebarHeader, SidebarTrigger } from "@virtari-packages/react-sidebar";
import { Stepper, StepperStep } from "@virtari-packages/react-stepper";
import { Tabs, TabsContent, TabsList, TabsPanels, TabsTrigger, type TabsVariant } from "@virtari-packages/react-tabs";
import { Demo } from "../Demo";
import { PageTurn } from "./PageTurn";
import "./TravelSection.css";

const stay = (e: MouseEvent) => e.preventDefault();

const FILES = Array.from({ length: 48 }, (_, i) => ({ name: `Invoice ${String(i + 1).padStart(3, "0")}.pdf`, size: `${120 + ((i * 37) % 400)} KB` }));

function Segments() {
  const [view, setView] = useState("board");
  const [range, setRange] = useState("week");
  return (
    <div className="lab-travel-stack">
      <SegmentedControl value={view} onValueChange={setView} aria-label="View">
        <SegmentedControlItem value="list" icon={<IconList />}>List</SegmentedControlItem>
        <SegmentedControlItem value="board" icon={<IconLayoutKanban />}>Board</SegmentedControlItem>
        <SegmentedControlItem value="calendar" icon={<IconCalendar />}>Calendar</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl fullWidth className="lab-travel-fill" value={range} onValueChange={setRange} aria-label="Range">
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
        <SegmentedControlItem value="week">Week</SegmentedControlItem>
        <SegmentedControlItem value="month" disabled>Month</SegmentedControlItem>
        <SegmentedControlItem value="year">Year</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}

const PLACES = [
  { href: "#home", label: "Home", icon: <IconHome />, text: "Three tasks are due today." },
  { href: "#files", label: "Files", icon: <IconFolder />, text: "Two files were shared with you." },
  { href: "#wallet", label: "Wallet", icon: <IconWallet />, text: "Your balance is 128.40 euros." },
  { href: "#alerts", label: "Alerts", icon: <IconBell />, text: "You have read everything." },
];

function BottomBar({ variant }: { variant: BottomNavVariant }) {
  const [path, setPath] = useState("#home");
  return (
    <div className="lab-travel-phone">
      <p>{PLACES.find((p) => p.href === path)?.text}</p>
      <BottomNav position="static" variant={variant} size="lg" currentPath={path} aria-label={`Places, ${variant}`}>
        {PLACES.map((p) => (
          <BottomNavItem key={p.href} href={p.href} icon={p.icon} label={p.label} onClick={(e) => { stay(e); setPath(p.href); }} />
        ))}
      </BottomNav>
    </div>
  );
}

const NOTES = [
  { value: "draft", label: "Drafts", title: "Launch notes", text: "The opening paragraph still needs a number from Sam." },
  { value: "shared", label: "Shared", title: "Studio brief", text: "Mina added two reference pictures this morning." },
  { value: "archive", label: "Archive", title: "Spring plan", text: "Closed in April, kept for the budget figures." },
];

function NoteTabs({ variant, vertical }: { variant: "underline" | "pills"; vertical?: boolean }) {
  return (
    <Tabs defaultValue="draft" orientation={vertical ? "vertical" : "horizontal"} className="lab-travel-card">
      <TabsList variant={variant} aria-label="Notes">
        {NOTES.map((n) => <TabsTrigger key={n.value} value={n.value}>{n.label}</TabsTrigger>)}
      </TabsList>
      {NOTES.map((n) => (
        <TabsContent key={n.value} value={n.value}><h4>{n.title}</h4><p>{n.text}</p></TabsContent>
      ))}
    </Tabs>
  );
}

const WALLET = [
  { value: "balance", label: "Balance", rows: [["Main account", "128.40 euros"], ["Savings", "2,310.00 euros"], ["Studio card", "46.15 euros"]] },
  { value: "paid", label: "Paid", rows: [["Photo studio", "Paid Monday"], ["Print shop", "Paid Tuesday"], ["Mina Studio", "Paid Friday"]] },
  { value: "cards", label: "Cards", rows: [["Studio card", "Active"], ["Travel card", "Active"], ["Old card", "Closed"]] },
  { value: "invoices", label: "Invoices", rows: [["Invoice 014", "Sent"], ["Invoice 013", "Paid"], ["Invoice 012", "Paid"]] },
];

function DragTabs() {
  return (
    <Tabs defaultValue="paid" className="lab-travel-card lab-travel-drag" style={{ maxInlineSize: 560 }}>
      <TabsList variant="segmented" fullWidth aria-label="Wallet">
        {WALLET.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
      </TabsList>
      <TabsPanels touchOnly={false}>
        {WALLET.map((t) => (
          <TabsContent key={t.value} value={t.value}>
            <ul className="lab-travel-list">
              {t.rows.map(([name, note]) => <li key={name}><span>{name}</span><span>{note}</span></li>)}
            </ul>
          </TabsContent>
        ))}
      </TabsPanels>
    </Tabs>
  );
}

const DAYS = ["Today", "Tomorrow", "This week", "Later", "Someday", "Done", "Archive"];

function DragVariants() {
  return (
    <div className="lab-travel-variants">
      {(["pills", "underline", "line", "boxed", "soft"] satisfies TabsVariant[]).map((variant) => (
        <Tabs key={variant} defaultValue="Tomorrow">
          <TabsList variant={variant} aria-label={`Tasks, ${variant}`}>
            {DAYS.slice(0, 4).map((d) => <TabsTrigger key={d} value={d} disabled={d === "This week"}>{d}</TabsTrigger>)}
          </TabsList>
        </Tabs>
      ))}
      <Tabs defaultValue="Today" style={{ maxInlineSize: 300 }}>
        <TabsList variant="segmented" aria-label="Tasks, more than fit">
          {DAYS.map((d) => <TabsTrigger key={d} value={d}>{d}</TabsTrigger>)}
        </TabsList>
      </Tabs>
    </div>
  );
}

const MENUS = [
  { label: "Tasks", items: ["Today", "Upcoming", "Assigned to me", "Completed"] },
  { label: "Files", items: ["Recent", "Shared with the whole design team"] },
  { label: "Wallet", items: ["Balance", "Payments", "Invoices", "Cards", "Tax documents", "Limits"] },
];

function Menubar() {
  return (
    <Nav orientation="horizontal" aria-label="Product" className="lab-travel-menubar">
      <NavList>
        {MENUS.map((menu) => (
          <NavItem key={menu.label} label={menu.label} submenu={
            <NavSubmenu>
              <NavList>
                {menu.items.map((item) => <NavItem key={item} href="#menu" label={item} onClick={stay} />)}
              </NavList>
            </NavSubmenu>
          } />
        ))}
      </NavList>
    </Nav>
  );
}

function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="lab-travel-app">
      <Sidebar size="sm" blockSize="100%" collapsed={collapsed} onCollapsedChange={setCollapsed} shortcut={false} aria-label="App">
        <SidebarHeader>
          <SidebarTrigger />
          {!collapsed && <strong>Studio</strong>}
        </SidebarHeader>
        <SidebarBody>
          <Nav collapsed={collapsed} currentPath="#notes" aria-label="Workspace">
            <NavList>
              <NavItem href="#home" icon={<IconHome />} label="Home" onClick={stay} />
              <NavItem href="#notes" icon={<IconNotes />} label="Notes" onClick={stay} />
              <NavItem icon={<IconFolder />} label="Files" submenu={
                <NavSubmenu>
                  <NavList>
                    <NavItem href="#shared" label="Shared" onClick={stay} />
                    <NavItem href="#trash" label="Trash" onClick={stay} />
                  </NavList>
                </NavSubmenu>
              } />
              <NavItem href="#settings" icon={<IconSettings />} label="Settings" onClick={stay} />
            </NavList>
          </Nav>
        </SidebarBody>
      </Sidebar>
      <main>
        <div className="lab-travel-card"><h4>Launch notes</h4><p>The page makes room as the sidebar folds.</p></div>
      </main>
    </div>
  );
}

const STEPS = ["Cart", "Address", "Payment", "Review"];

function Checkout() {
  const [step, setStep] = useState(1);
  return (
    <div className="lab-travel-stack" style={{ maxInlineSize: 760 }}>
      <Stepper activeStep={step} aria-label="Checkout">
        {STEPS.map((label) => <StepperStep key={label} label={label} />)}
      </Stepper>
      <div className="lab-travel-row">
        <Button size="sm" variant="soft" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        <Button size="sm" disabled={step === STEPS.length} onClick={() => setStep(step + 1)}>Next</Button>
        <Button size="sm" variant="ghost" onClick={() => setStep(step === STEPS.length ? 0 : STEPS.length)}>
          {step === STEPS.length ? "Start over" : "Finish all"}
        </Button>
      </div>
    </div>
  );
}

function FilePages() {
  const [page, setPage] = useState(0);
  return (
    <div className="lab-travel-card" style={{ maxInlineSize: 620 }}>
      <ul className="lab-travel-list">
        {FILES.slice(page * 4, page * 4 + 4).map((f) => <li key={f.name}><span>{f.name}</span><span>{f.size}</span></li>)}
      </ul>
      <PaginationDefault page={page} pageSize={4} total={FILES.length} onPageChange={setPage} siblingCount={1} hidePageSize hideInfo />
    </div>
  );
}

const PATH = ["Files", "Clients", "Mina Studio", "Invoices"];

function Folders() {
  const [depth, setDepth] = useState(2);
  return (
    <div className="lab-travel-stack">
      <div className="lab-travel-card">
        <Breadcrumb items={PATH.slice(0, depth).map((label, i) => (i === depth - 1 ? { label } : { label, href: `#${i}` }))} />
      </div>
      <div className="lab-travel-row">
        <Button size="sm" variant="soft" disabled={depth === 1} onClick={() => setDepth(depth - 1)}>Up one level</Button>
        <Button size="sm" disabled={depth === PATH.length} onClick={() => setDepth(depth + 1)}>
          {depth === PATH.length ? "Deepest folder" : `Open ${PATH[depth]}`}
        </Button>
      </div>
    </div>
  );
}

function ScrollHeader() {
  return (
    <div className="lab-travel-scroll" tabIndex={0} role="region" aria-label="Files with a header that hides">
      <Header>
        <HeaderRow slot="main" sticky="smart" gutter="sm">
          <HeaderSection side="start"><strong>Files</strong></HeaderSection>
          <HeaderSection side="end"><Button size="xs" variant="soft">Upload</Button></HeaderSection>
        </HeaderRow>
      </Header>
      <ul className="lab-travel-list">
        {FILES.slice(0, 24).map((f) => <li key={f.name}><span>{f.name}</span><span>{f.size}</span></li>)}
      </ul>
    </div>
  );
}

export default function TravelSection() {
  return (
    <>
      <Demo wide title="Draggable tabs" hint="Hold the selected tab and slide it, or flick it. The panels move with it, and dragging a panel moves the tab. Escape puts it back." spec="follows on the drag spring; a flick goes one tab further; lands on the slide spring, 330 ms, slower over long ways">
        <DragTabs />
      </Demo>
      <Demo wide title="Every kind of tabs" hint="Drag any of them. This week is off, so it is passed over. The last row scrolls when you reach its edge." spec="same springs; pulls up to 12 px past the ends; touch drags from the selected tab only">
        <DragVariants />
      </Demo>
      <Demo title="Segmented control" hint="Click an item, or hold the selection and drag it. Month is off, so it lands beside it." spec="slide spring, 330 ms, up to 24% longer at speed; drag follows the pointer">
        <Segments />
      </Demo>
      <Demo title="Bottom navigation" hint="Tap a place, or hold the pill and slide it along the bar." spec="slide spring, 330 ms; press lifts the pill 6 px">
        <BottomBar variant="material" />
      </Demo>
      <Demo title="Bottom navigation, underline" hint="The same travel for a line. It can be dragged too." spec="slide spring, 330 ms, stretches along the bar only">
        <BottomBar variant="underline" />
      </Demo>
      <Demo title="Tabs" hint="Go right, then left. The panel arrives from the side its tab is on." spec="line: slide spring, 330 ms; panel: 12 px, 200 ms, ease swift">
        <NoteTabs variant="underline" />
      </Demo>
      <Demo title="Vertical tabs" hint="The pill stretches downwards here, and panels rise or drop." spec="slide spring, 330 ms; panel: 12 px, 200 ms">
        <NoteTabs variant="pills" vertical />
      </Demo>
      <Demo wide title="Pagination" hint="Step through the pages. The numbers glide and the highlight stays with its page." spec="settle spring, 350 ms; new numbers fade in, 150 ms">
        <FilePages />
      </Demo>
      <Demo wide title="Navigation menu" hint="Open one menu, then move across the others. One panel changes place and size." spec="morph: settle spring, 350 ms; content 12 px, 200 ms; closes in 120 ms">
        <Menubar />
      </Demo>
      <Demo wide title="Sidebar" hint="Fold and unfold it with the button at the top." spec="width: glide spring, 430 ms, no overshoot; labels return in 200 ms">
        <AppSidebar />
      </Demo>
      <Demo wide title="Stepper" hint="Press Next, or finish every step at once and watch progress cross them in order." spec="line: settle spring, 350 ms; each step 100 ms after the last, 240 ms at most; back 50 ms">
        <Checkout />
      </Demo>
      <Demo title="Breadcrumb" hint="Open a folder. Its name slides out from the one before." spec="8 px, 200 ms, ease swift">
        <Folders />
      </Demo>
      <Demo title="Header" hint="Scroll down, then up a little." spec="hides in 200 ms, returns in 300 ms, ease fluid">
        <ScrollHeader />
      </Demo>
      <Demo wide title="Page turn" hint="Open a task. The next screen opens from the button you pressed." spec="ring from the control, 460 ms; crossfade 150 ms without View Transitions; instant with reduced motion">
        <PageTurn />
      </Demo>
    </>
  );
}
