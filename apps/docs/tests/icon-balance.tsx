import React, { type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { IconBell, IconPlus, IconSearch, IconSettings, IconUser, Icon } from "@virtari-packages/react-icons";
import { Button } from "@virtari-packages/react-button";
import { Toggle } from "@virtari-packages/react-toggle";
import { Tabs, TabsList, TabsTrigger } from "@virtari-packages/react-tabs";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Chip, ChipIcon } from "@virtari-packages/react-chip";
import { Badge } from "@virtari-packages/react-badge";
import { Nav, NavItem, NavList } from "@virtari-packages/react-nav";
import { Input, InputIcon, InputWrapper } from "@virtari-packages/react-input";
import { Select, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@virtari-packages/react-dropdown-menu";
import { CopyButton } from "@virtari-packages/react-copy-button";
import "@fontsource-variable/geist";
import "@virtari-packages/core";
import "@virtari-packages/tokens";
import "@virtari-packages/react-icons/styles";
import "@virtari-packages/react-button/styles";
import "@virtari-packages/react-toggle/styles";
import "@virtari-packages/react-tabs/styles";
import "@virtari-packages/react-segmented-control/styles";
import "@virtari-packages/react-chip/styles";
import "@virtari-packages/react-badge/styles";
import "@virtari-packages/react-nav/styles";
import "@virtari-packages/react-input/styles";
import "@virtari-packages/react-copy-button/styles";
import "@virtari-packages/react-select/styles";
import "@virtari-packages/react-dropdown-menu/styles";

/** Every way an icon gets into a control. The control must draw all of them at one size. */
const SIZES = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;
const own = SIZES.slice(0, 7), three = ["sm", "md", "lg"] as const, five = SIZES.slice(0, 5);
const forms: [string, (Glyph: typeof IconPlus) => ReactNode][] = [
  ["plain", (Glyph) => <Glyph />],
  ["Icon", (Glyph) => <Icon icon={Glyph} />],
  ["Icon sm", (Glyph) => <Icon icon={Glyph} size="sm" />],
  ["size 16", (Glyph) => <Icon icon={Glyph} size={16} />],
];
const Row = ({ name, children }: { name: string; children: ReactNode }) => (
  <section data-row={name} style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}><code style={{ inlineSize: 150, fontSize: 12 }}>{name}</code>{children}</section>
);
const cell = (key: string, node: ReactNode) => <span key={key} data-cell={key}>{node}</span>;

function App() {
  return (
    <main style={{ display: "grid", gap: 14, padding: 20 }}>
      {forms.map(([name, icon]) => <React.Fragment key={name}>
        <Row name={`Button ${name}`}>{SIZES.map((s) => cell(s, <Button size={s} leftSection={icon(IconPlus)}>Create</Button>))}</Row>
        <Row name={`Button child ${name}`}>{SIZES.map((s) => cell(s, <Button size={s} variant="soft">{icon(IconPlus)} Create</Button>))}</Row>
        <Row name={`IconButton ${name}`}>{SIZES.map((s) => cell(s, <Button size={s} variant="outline" aria-label="Settings">{icon(IconSettings)}</Button>))}</Row>
        <Row name={`Toggle ${name}`}>{own.map((s) => cell(s, <Toggle size={s}>{icon(IconBell)} Alerts</Toggle>))}</Row>
        <Row name={`Tabs ${name}`}>{SIZES.map((s) => cell(s, <Tabs defaultValue="a"><TabsList size={s}><TabsTrigger value="a">{icon(IconUser)} Profile</TabsTrigger></TabsList></Tabs>))}</Row>
        <Row name={`Segmented ${name}`}>{SIZES.map((s) => cell(s, <SegmentedControl aria-label="View" size={s} defaultValue="a"><SegmentedControlItem value="a" icon={icon(IconUser)}>Profile</SegmentedControlItem></SegmentedControl>))}</Row>
        <Row name={`Chip ${name}`}>{three.map((s) => cell(s, <Chip size={s}><ChipIcon>{icon(IconUser)}</ChipIcon>Owner</Chip>))}</Row>
        <Row name={`Badge ${name}`}>{(["xs", ...three] as const).map((s) => cell(s, <Badge size={s} leftSection={icon(IconBell)}>New</Badge>))}</Row>
        <Row name={`Nav ${name}`}>{three.map((s) => cell(s, <Nav aria-label="Main" size={s}><NavList><NavItem href="#" icon={icon(IconSettings)} label="Settings" /></NavList></Nav>))}</Row>
        <Row name={`Input ${name}`}>{own.map((s) => cell(s, <InputWrapper style={{ inlineSize: 150 }}><InputIcon side="start">{icon(IconSearch)}</InputIcon><Input size={s} placeholder="Search" aria-label="Search" /></InputWrapper>))}</Row>
      </React.Fragment>)}
      <Row name="Select">{own.map((s) => cell(s, <Select><SelectTrigger size={s} aria-label="Role"><SelectValue placeholder="Role" /></SelectTrigger></Select>))}</Row>
      <Row name="Menu"><DropdownMenu open modal={false}><DropdownMenuTrigger asChild><Button variant="outline">Menu</Button></DropdownMenuTrigger><DropdownMenuContent side="right">{forms.map(([name, icon]) => <DropdownMenuItem key={name}>{icon(IconUser)} Profile</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu></Row>
      <Row name="Copy">{five.map((s) => cell(s, <CopyButton size={s} value="x">Copy</CopyButton>))}</Row>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
