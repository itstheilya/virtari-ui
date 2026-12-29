import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Text, Heading } from "@virtari-packages/react-text";
import { Input } from "@virtari-packages/react-input";
import { Textarea } from "@virtari-packages/react-textarea";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { CheckboxField } from "@virtari-packages/react-checkbox";
import { Card, CardHeader, CardTitle, CardDescription } from "@virtari-packages/react-card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@virtari-packages/react-table";
import { Tabs, TabsList, TabsTrigger } from "@virtari-packages/react-tabs";
import { PillRadio, PillRadioItem } from "@virtari-packages/react-radio-group";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, Combobox, ComboboxTrigger } from "@virtari-packages/react-select";
import { DataTable } from "@virtari-packages/react-data-table";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbPage } from "@virtari-packages/react-breadcrumb";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@virtari-packages/react-dropdown-menu";
import { IconUser } from "@virtari-packages/react-icons";
import { Stack, Container } from "@virtari-packages/react-layout";
import "@virtari-packages/core";
import "@virtari-packages/tokens";
import "@virtari-packages/react-text/styles";
import "@virtari-packages/react-text/heading/styles";
import "@virtari-packages/react-input/styles";
import "@virtari-packages/react-textarea/styles";
import "@virtari-packages/react-button/styles";
import "@virtari-packages/react-badge/styles";
import "@virtari-packages/react-checkbox/styles";
import "@virtari-packages/react-card/styles";
import "@virtari-packages/react-table/styles";
import "@virtari-packages/react-tabs/styles";
import "@virtari-packages/react-radio-group/styles";
import "@virtari-packages/react-select/styles";
import "@virtari-packages/react-select/combobox/styles";
import "@virtari-packages/react-layout/styles";
import "@virtari-packages/react-data-table/styles";
import "@virtari-packages/react-breadcrumb/styles";
import "@virtari-packages/react-dropdown-menu/styles";
import type { CSSProperties } from "react";

const mixed = "جلسه Q3.";
const longName = "آزاده احمدی محمدی رضایی";
const english = "English Q3.";
const longEnglish = "Alexandra Mary Elizabeth Johnson";
const narrow = { inlineSize: "var(--vds-space-32)" };
const cut: CSSProperties = { ...narrow, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
const clamp: CSSProperties = { ...narrow, display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" };
const repeatedName = [longName, longName, longName].join(" ");
const data = [{ name: longName }];
const columns = [
  { accessorKey: "name", header: "Name", size: 128, cell: () => <DataTable.Cells.Text value={<bdi>{longName}</bdi>} /> },
  { id: "avatar", accessorKey: "name", header: "Avatar", size: 128, cell: () => <DataTable.Cells.Avatar fallback="آ" primary={longName} /> },
];

function CutCases({ dir }: { dir: "ltr" | "rtl" }) {
  const id = (name: string) => dir + "-" + name;
  return (
    <Stack dir={dir} gap="sm">
      <Heading level={2}>{dir.toUpperCase()} truncation</Heading>
      <Text id={id("short")} truncate style={narrow}>{longName}</Text>
      <Text id={id("isolated-short")} truncate style={narrow}><bdi>{longName}</bdi></Text>
      <CardDescription id={id("clamped")} style={clamp}>{repeatedName}</CardDescription>
      <CardDescription id={id("clamped-bdi")} style={clamp}><bdi>{repeatedName}</bdi></CardDescription>
      <Text id={id("english-short")} truncate style={narrow}>{longEnglish}</Text>
      <Card style={narrow}>
        <CardHeader><CardTitle id={id("card-cut")} style={{ ...cut, inlineSize: "100%" }}><bdi>{longName}</bdi></CardTitle></CardHeader>
      </Card>
      <div id={id("cell-cut")} style={{ inlineSize: "var(--vds-space-64)" }}>
        <DataTable.Root data={data} columns={columns}>
          <DataTable.ScrollArea><DataTable.Table><DataTable.Header /><DataTable.Body /></DataTable.Table></DataTable.ScrollArea>
        </DataTable.Root>
      </div>
      <DropdownMenu dir={dir} open modal={false}>
        <DropdownMenuTrigger asChild><Button aria-label="Truncated menu">Menu</Button></DropdownMenuTrigger>
        <DropdownMenuContent style={narrow}>
          <DropdownMenuItem id={id("menu-wrap")}><bdi>{longName}</bdi></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Tabs dir={dir} defaultValue="cut">
        <TabsList aria-label="Truncated tab"><TabsTrigger id={id("tab-cut")} value="cut" style={narrow}><bdi>{longName}</bdi></TabsTrigger></TabsList>
      </Tabs>
      <Select dir={dir} defaultValue="cut">
        <SelectTrigger id={id("select-cut")} style={narrow} aria-label="Truncated selection"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="cut"><bdi>{longName}</bdi></SelectItem></SelectContent>
      </Select>
      <Breadcrumb style={narrow}><BreadcrumbList><BreadcrumbItem><BreadcrumbPage id={id("crumb-cut")} style={narrow}><bdi>{longName}</bdi></BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
      <Input id={id("empty-input")} aria-label="Empty text field" />
      <Text id={id("icon-row")} leftSection={<IconUser />}>{longName}</Text>
      <Badge id={id("badge-row")}><IconUser />{longName}</Badge>
    </Stack>
  );
}
const root = createRoot(document.getElementById("root")!);

flushSync(() => root.render(
  <Container width="sm">
    <Stack gap="md">
      <Heading level={1}>Mixed-script direction</Heading>
      <Text id="start">{mixed}</Text>
      <Text id="end" align="end">{mixed}</Text>
      <Text id="center" align="center">{mixed}</Text>
      <Heading id="heading" level={2}>جلسه Q3</Heading>
      <Text id="english">{english}</Text>
      <Text id="english-explicit" dir="ltr">{english}</Text>
      <Text id="explicit" dir="ltr">{mixed}</Text>
      <div dir="ltr"><Text id="nested-ltr">{mixed}</Text></div>
      <div dir="rtl"><Text id="nested-rtl">{mixed}</Text></div>
      <Text id="lines">{mixed}<br />{english}<br />שלום Q3.</Text>
      <Text id="arabic">اجتماع Q3.</Text>
      <Text id="hebrew">פגישה Q3.</Text>
      <Text id="full-name">{longName}</Text>
      <CutCases dir="ltr" />
      <CutCases dir="rtl" />
      <Text id="mention">Hello <bdi>{longName}</bdi>.</Text>
      <Card>
        <CardHeader>
          <CardTitle id="card-title">{mixed}</CardTitle>
          <CardDescription>{longName}.</CardDescription>
        </CardHeader>
      </Card>
      <Button id="button">{mixed}</Button>
      <CheckboxField label={mixed} description={longName} labelProps={{ id: "checkbox-label" }} />
      <Tabs defaultValue="one">
        <TabsList aria-label="Example tabs">
          <TabsTrigger id="tab" value="one">{mixed}</TabsTrigger>
          <TabsTrigger value="two">{english}</TabsTrigger>
        </TabsList>
      </Tabs>
      <PillRadio defaultValue="one" aria-label="Example radios">
        <PillRadioItem id="radio" value="one">{mixed}</PillRadioItem>
        <PillRadioItem value="two">{english}</PillRadioItem>
      </PillRadio>
      <Select defaultValue="one">
        <SelectTrigger id="select" aria-label="Example select"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="one">{mixed}</SelectItem></SelectContent>
      </Select>
      <Combobox items={[{ value: "one", label: mixed }]} defaultValue="one">
        <ComboboxTrigger id="combobox" aria-label="Example combobox" />
      </Combobox>
      <Table>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead align="end">Title</TableHead><TableHead numeric>Count</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell id="table-start">{mixed}</TableCell><TableCell id="table-end" align="end">{mixed}</TableCell><TableCell id="table-number" numeric>123.45</TableCell></TableRow></TableBody>
      </Table>
      <Input id="input" aria-label="Ordinary text" defaultValue={mixed} />
      <Input id="search" aria-label="Search" type="search" defaultValue={mixed} />
      <Input id="input-explicit" aria-label="Explicit English" dir="ltr" defaultValue={mixed} />
      <div dir="ltr"><Input id="input-nested" aria-label="Nested explicit English" defaultValue={mixed} /></div>
      <Input id="email" aria-label="Email" type="email" defaultValue="name@example.org" />
      <Input id="url" aria-label="URL" type="url" defaultValue="https://example.org" />
      <Input id="tel" aria-label="Telephone" type="tel" defaultValue="+123456" />
      <Input id="number" aria-label="Number" type="number" defaultValue="123" />
      <Input id="password" aria-label="Password" type="password" defaultValue={mixed} />
      <Input id="address" aria-label="Address" autoComplete="street-address" defaultValue="13 Main Street" />
      <Textarea id="textarea" aria-label="Multiline text" defaultValue={mixed + "\n" + english + "\nשלום Q3."} />
      <Textarea id="textarea-explicit" dir="ltr" aria-label="Explicit multiline" defaultValue={mixed} />
      <Textarea id="textarea-address" autoComplete="street-address" aria-label="Postal address" defaultValue="13 Main Street" />
    </Stack>
  </Container>
));

const get = (id: string) => document.getElementById(id)!;
const label = (id: string) => get(id).querySelector<HTMLElement>(".vds-data-table-text-cell") ?? get(id).querySelector<HTMLElement>(".vds-bidi, .vds-control-text") ?? get(id);
const checks: string[] = [];
function check(ok: boolean, name: string) {
  checks.push(`${ok ? "PASS" : "FAIL"} ${name}`);
}
function bounds(node: Node, index?: number) {
  const range = document.createRange();
  if (index === undefined) range.selectNodeContents(node);
  else {
    range.setStart(node, index);
    range.setEnd(node, index + 1);
  }
  return range.getBoundingClientRect();
}
function rtlOrder(node: Node) {
  const value = node.textContent ?? "";
  return bounds(node, value.length - 1).right <= bounds(node, 0).left;
}
function aligned(id: string, side: "start" | "end" | "center") {
  const box = label(id).getBoundingClientRect();
  const ink = bounds(label(id));
  if (side === "start") return Math.abs(ink.left - box.left) < 2;
  if (side === "end") return Math.abs(ink.right - box.right) < 2;
  return Math.abs((ink.left + ink.right) - (box.left + box.right)) < 2;
}
function firstText(element: HTMLElement): Text {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) if (node.textContent?.trim()) return node as Text;
  throw new Error("No text in " + element.id);
}
function checkCut(id: string, rtl: boolean, multiline = false, element = label(id)) {
  const box = element.getBoundingClientRect();
  const text = firstText(element);
  const first = bounds(text, 0);
  const rects = Array.from({ length: text.length }, (_, i) => bounds(text, i));
  const onFirstLine = rects.filter(rect => Math.abs(rect.top - first.top) < 2);
  const start = rtl ? first.right : first.left;
  const readingStart = rtl ? Math.max(...onFirstLine.map(rect => rect.right)) : Math.min(...onFirstLine.map(rect => rect.left));
  check(first.width > 0 && first.left >= box.left - 2 && first.right <= box.right + 2 &&
    (first.top + first.bottom) / 2 >= box.top && (first.top + first.bottom) / 2 <= box.bottom && Math.abs(start - readingStart) < 2,
    id + " keeps the first letter visible at the reading start");
  if (multiline) {
    check(element.scrollHeight > element.clientHeight || rects.some(rect => !rect.width || rect.top >= box.bottom - 2), id + " hides later lines");
    check(new Set(rects.filter(rect => rect.width && rect.top < box.bottom - 2).map(rect => Math.round(rect.top))).size === 2, id + " shows two lines");
    check(getComputedStyle(element).webkitLineClamp === "2", id + " clamps at two lines");
  } else {
    check(element.scrollWidth > element.clientWidth, id + " cuts an overflowing name");
    check(Math.abs(start - (rtl ? box.right : box.left)) < 3, id + " starts at the reading edge of the cutting box");
    check(getComputedStyle(element).textOverflow === "ellipsis", id + " requests an ellipsis");
  }
  check(!element.querySelector("bdi"), id + " has no nested implicit isolate");
}
async function run() {
  await document.fonts.ready;
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  await new Promise(resolve => setTimeout(resolve, 400));
  for (const id of ["start", "end", "center", "arabic", "hebrew", "card-title"]) {
    check(getComputedStyle(label(id)).direction === "rtl", `${id} uses first-strong direction`);
    const text = label(id).firstChild!;
    check(text.nodeType === Node.TEXT_NODE && rtlOrder(text), `${id} places final punctuation at the reading end`);
  }
  check(aligned("start", "start"), "Persian text stays at page start");
  check(aligned("end", "end"), "Explicit end alignment stays at page end");
  check(aligned("center", "center"), "Center alignment stays centered");
  check(getComputedStyle(label("explicit")).direction === "ltr", "Explicit text direction wins");
  for (const id of ["nested-ltr", "nested-rtl"]) {
    check(getComputedStyle(label(id)).direction === "rtl", `${id} text chooses its own direction inside the layout`);
  }
  const before = bounds(label("english-explicit"));
  const after = bounds(label("english"));
  check(before.width === after.width && before.height === after.height &&
    before.left === after.left, "English text matches explicitly directed English geometry");
  check(getComputedStyle(label("heading")).direction === "rtl", "Mixed-script heading uses paragraph direction");
  const lines = [...label("lines").childNodes].filter(node => node.nodeType === Node.TEXT_NODE);
  check(lines.length === 3 && rtlOrder(lines[0]) &&
    bounds(lines[1], 0).left < bounds(lines[1], lines[1].textContent!.length - 2).left &&
    rtlOrder(lines[2]), "Explicit line breaks keep readable script order");
  for (const dir of ["ltr", "rtl"]) {
    for (const name of ["short", "isolated-short", "card-cut", "cell-cut", "tab-cut", "select-cut", "crumb-cut"]) checkCut(dir + "-" + name, true);
    const menu = label(dir + "-menu-wrap");
    const letters = Array.from({ length: longName.length }, (_, i) => bounds(firstText(menu), i));
    check(new Set(letters.filter(rect => rect.width).map(rect => Math.round(rect.top))).size > 1 &&
      menu.scrollWidth <= menu.clientWidth + 1, dir + " menu shows a long name whole, in more lines");
    for (const name of ["clamped", "clamped-bdi"]) checkCut(dir + "-" + name, true, true);
    checkCut(dir + "-english-short", false);
    const avatarCell = get(dir + "-cell-cut").querySelector(".vds-data-table-avatar-cell")!;
    checkCut(dir + "-avatar-cut", true, false, avatarCell.querySelector<HTMLElement>(".vds-data-table-avatar-cell-primary")!);
    const avatar = avatarCell.querySelector(".vds-avatar")!.getBoundingClientRect();
    const name = avatarCell.querySelector(".vds-data-table-avatar-cell-primary")!.getBoundingClientRect();
    check(dir === "rtl" ? avatar.left >= name.right : avatar.right <= name.left, dir + " avatar stays at the layout start");
    check(getComputedStyle(get(dir + "-empty-input")).direction === dir, dir + " empty field inherits page direction");
    const icon = get(dir + "-icon-row").querySelector("svg")!.getBoundingClientRect();
    const text = label(dir + "-icon-row").getBoundingClientRect();
    check(dir === "rtl" ? icon.left >= text.right : icon.right <= text.left, dir + " icon stays at the layout start");
    const badgeIcon = get(dir + "-badge-row").querySelector("svg")!.getBoundingClientRect();
    const badgeText = label(dir + "-badge-row").getBoundingClientRect();
    check(dir === "rtl" ? badgeIcon.left >= badgeText.right : badgeIcon.right <= badgeText.left, dir + " badge icon stays at the layout start");
  }
  check(getComputedStyle(get("mention").querySelector("bdi")!).unicodeBidi !== "normal", "An inline bdi remains isolated");
  for (const id of ["button", "checkbox-label", "tab", "radio", "select", "combobox", "table-start", "table-end"]) {
    check(getComputedStyle(label(id)).direction === "rtl", `${id} uses package-owned first-strong direction`);
  }
  for (const id of ["input", "search", "textarea"]) {
    const field = get(id) as HTMLInputElement | HTMLTextAreaElement;
    check(getComputedStyle(field).unicodeBidi === "plaintext", `${id} follows typed text`);
    field.value = english;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    check(field.value === english && getComputedStyle(field).unicodeBidi === "plaintext", `${id} keeps native editing`);
    field.value = mixed;
  }
  for (const id of ["input-explicit", "input-nested", "email", "url", "tel", "number", "password", "address", "textarea-explicit", "textarea-address"]) {
    check(getComputedStyle(get(id)).unicodeBidi !== "plaintext", `${id} retains native direction`);
  }
  document.getElementById("results")!.textContent = checks.join("\n");
}
run().catch(error => { document.getElementById("results")!.textContent = String(error); });
