// Every control that shows a selection, on a plain and on a colorful page: what scripts/check-glass-selected.mjs measures.
// ?theme=light|dark|dark-oled &mode=liquid|crystal &back=plain|busy
import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../styles/global.css";
import { IconBell, IconHome, IconSearch } from "@virtari-packages/react-icons";
import { BottomNav, BottomNavItem } from "@virtari-packages/react-bottom-nav";
import { CheckboxCard, PillCheckbox, PillCheckboxItem } from "@virtari-packages/react-checkbox";
import { Calendar } from "@virtari-packages/react-date-picker";
import { Nav, NavItem, NavList } from "@virtari-packages/react-nav";
import { Pagination } from "@virtari-packages/react-pagination";
import { PillRadio, PillRadioItem, RadioCard, RadioGroup, SegmentedRadio, SegmentedRadioItem } from "@virtari-packages/react-radio-group";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { Tabs, TabsList, TabsTrigger, type TabsVariant } from "@virtari-packages/react-tabs";
import { Toggle } from "@virtari-packages/react-toggle";
import { CalendarDate } from "@internationalized/date";
import { enableCrystalGlass } from "@virtari-packages/surface-crystal-glass/effect";

const query = new URLSearchParams(location.search);
const root = document.documentElement;
root.dataset.theme = query.get("theme") ?? "light";
root.dataset.vdsLiquidMode = query.get("mode") ?? "liquid";

const NAMES = ["Year", "Month", "Week"];
/** `on` and `off` say which parts are compared: a selected one and one that is not. `mark`: it also has a check or a dot. `bare`: it lies on the page with no glass of its own. */
const Case = ({ name, on, off, mark, bare, children }: { name: string; on: string; off: string; mark?: boolean; bare?: boolean; children: ReactNode }) => (
  <section data-case={name} data-on={on} data-off={off} data-mark={mark ? "" : undefined} data-bare={bare ? "" : undefined}>{children}</section>
);
const tabs = (variant: TabsVariant) => (
  <Case bare={variant !== "segmented"} key={variant} name={`tabs ${variant}`} on='[role="tab"][data-state="active"]' off='[role="tab"][data-state="inactive"]'>
    <Tabs defaultValue="Month">
      <TabsList variant={variant} aria-label="Range">{NAMES.map((name) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}</TabsList>
    </Tabs>
  </Case>
);

function Pages() {
  const [page, setPage] = useState(2);
  return <Pagination.Default page={page} pageSize={10} total={40} onPageChange={setPage} hidePageSize hideInfo />;
}

function Selected() {
  return (
    <main data-back={query.get("back") ?? "plain"} style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 28, padding: 28, minHeight: "100vh", alignItems: "center", justifyItems: "center", background: query.get("back") === "busy" ? "conic-gradient(from 40deg at 45% 40%, #6d28d9, #2563eb, #0ea5a4, #f59e0b, #db2777, #6d28d9)" : "var(--vds-color-bg)" }}>
      <Case name="segmented control" on='[data-state="checked"]' off='[data-state="unchecked"]'>
        <SegmentedControl defaultValue="Month" aria-label="Range">{NAMES.map((name) => <SegmentedControlItem key={name} value={name}>{name}</SegmentedControlItem>)}</SegmentedControl>
      </Case>
      {(["segmented", "pills", "solid", "soft", "bordered", "boxed", "underline", "line", "ghost"] satisfies TabsVariant[]).map(tabs)}
      <Case name="segmented radio" on='[data-state="checked"]' off='[data-state="unchecked"]'>
        <SegmentedRadio defaultValue="Month" aria-label="Range">{NAMES.map((name) => <SegmentedRadioItem key={name} value={name}>{name}</SegmentedRadioItem>)}</SegmentedRadio>
      </Case>
      <Case name="pill radio" on='[data-state="checked"]' off='[data-state="unchecked"]'>
        <PillRadio defaultValue="Month" aria-label="Range">{NAMES.map((name) => <PillRadioItem key={name} value={name}>{name}</PillRadioItem>)}</PillRadio>
      </Case>
      <Case mark name="pill checkbox" on='[data-state="checked"]' off='[data-state="unchecked"]'>
        <PillCheckbox aria-label="Range">{NAMES.map((name) => <PillCheckboxItem key={name} defaultChecked={name === "Month"}>{name}</PillCheckboxItem>)}</PillCheckbox>
      </Case>
      <Case name="toggle" on='[data-state="on"]' off='[data-state="off"]'>
        <div style={{ display: "flex", gap: 8 }}><Toggle variant="outline">Bold</Toggle><Toggle variant="outline" defaultPressed>Italic</Toggle></div>
      </Case>
      <Case name="toggle default" on='[data-state="on"]' off='[data-state="off"]'>
        <div style={{ display: "flex", gap: 8 }}><Toggle>Bold</Toggle><Toggle defaultPressed>Italic</Toggle></div>
      </Case>
      <Case name="bottom nav" on='[data-active="true"]' off='.vds-bottom-nav__item:not([data-active="true"])'>
        <BottomNav position="static" variant="floating" aria-label="App">{([["Home", IconHome], ["Search", IconSearch], ["Alerts", IconBell]] as const).map(([name, Icon]) => <BottomNavItem key={name} href={`#${name}`} icon={<Icon size={22} />} label={name} active={name === "Search"} />)}</BottomNav>
      </Case>
      <Case bare name="nav" on='.vds-nav__link[aria-current="page"]' off=".vds-nav__link:not([aria-current])">
        <Nav orientation="horizontal" currentPath="/Month"><NavList>{NAMES.map((name) => <NavItem key={name} href={`/${name}`} label={name} />)}</NavList></Nav>
      </Case>
      <Case bare name="pagination" on='[aria-current="page"]' off='button[aria-label$="2"]'>
        <Pages />
      </Case>
      <Case mark name="checkbox card" on='.vds-checkbox-card:has([data-state="checked"])' off='.vds-checkbox-card:not(:has([data-state="checked"]))'>
        <div style={{ display: "flex", gap: 8 }}><CheckboxCard label="Email" description="Weekly" /><CheckboxCard label="Phone" description="Daily" defaultChecked /></div>
      </Case>
      <Case mark name="radio card" on='.vds-radio-card:has([data-state="checked"])' off='.vds-radio-card:not(:has([data-state="checked"]))'>
        <RadioGroup defaultValue="b"><div style={{ display: "flex", gap: 8 }}><RadioCard value="a" label="Basic" description="Free" /><RadioCard value="b" label="Plus" description="Paid" /></div></RadioGroup>
      </Case>
      <Case bare name="calendar" on='.vds-calendar-cell[data-selected="true"]' off='.vds-calendar-cell:not([data-selected], [data-outside], [data-today])'>
        <Calendar aria-label="Day" defaultValue={new CalendarDate(2026, 3, 11)} />
      </Case>
      <Case mark name="select" on='.vds-select-item[data-state="checked"]' off='.vds-select-item[data-state="unchecked"]'>
        <Select defaultValue="Month"><SelectTrigger aria-label="Range"><SelectValue /></SelectTrigger><SelectContent>{NAMES.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select>
      </Case>
    </main>
  );
}

enableCrystalGlass(null, { mode: "liquid" });
createRoot(document.getElementById("root")!).render(<Selected />);
