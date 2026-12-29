import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Text, Heading } from "@virtari-packages/react-text";
import { Input } from "@virtari-packages/react-input";
import { Textarea } from "@virtari-packages/react-textarea";
import { Button } from "@virtari-packages/react-button";
import { CheckboxField } from "@virtari-packages/react-checkbox";
import { Card, CardHeader, CardTitle, CardDescription } from "@virtari-packages/react-card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@virtari-packages/react-table";
import { Tabs, TabsList, TabsTrigger } from "@virtari-packages/react-tabs";
import { PillRadio, PillRadioItem } from "@virtari-packages/react-radio-group";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, Combobox, ComboboxTrigger } from "@virtari-packages/react-select";
import { Stack, Container } from "@virtari-packages/react-layout";
import "@virtari-packages/core";
import "@virtari-packages/tokens";
import "@virtari-packages/react-text/styles";
import "@virtari-packages/react-text/heading/styles";
import "@virtari-packages/react-input/styles";
import "@virtari-packages/react-textarea/styles";
import "@virtari-packages/react-button/styles";
import "@virtari-packages/react-checkbox/styles";
import "@virtari-packages/react-card/styles";
import "@virtari-packages/react-table/styles";
import "@virtari-packages/react-tabs/styles";
import "@virtari-packages/react-radio-group/styles";
import "@virtari-packages/react-select/styles";
import "@virtari-packages/react-select/combobox/styles";
import "@virtari-packages/react-layout/styles";

const mixed = "جلسه Q3.";
const longName = "آزاده احمدی محمدی رضایی";
const english = "English Q3.";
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
      <Text id="short" truncate style={{ inlineSize: "var(--vds-space-32)" }}>{longName}</Text>
      <Text id="isolated-short" truncate style={{ inlineSize: "var(--vds-space-32)" }}><bdi>{longName}</bdi></Text>
      <div id="clamped" style={{ display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden", inlineSize: "var(--vds-space-32)" }}><Text>{longName} {longName} {longName}</Text></div>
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
const label = (id: string) => get(id).querySelector<HTMLElement>(".vds-bidi, .vds-control-text") ?? get(id);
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
async function run() {
  await document.fonts.ready;
  await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  for (const id of ["start", "end", "center", "arabic", "hebrew", "card-title"]) {
    check(getComputedStyle(label(id)).unicodeBidi === "plaintext", `${id} uses paragraph direction`);
    const text = label(id).firstChild!;
    check(text.nodeType === Node.TEXT_NODE && rtlOrder(text), `${id} places final punctuation at the reading end`);
  }
  check(aligned("start", "start"), "Persian text stays at page start");
  check(aligned("end", "end"), "Explicit end alignment stays at page end");
  check(aligned("center", "center"), "Center alignment stays centered");
  for (const id of ["explicit", "nested-ltr", "nested-rtl"]) {
    check(getComputedStyle(label(id)).unicodeBidi !== "plaintext", `${id} keeps its explicit direction`);
  }
  const before = bounds(label("english-explicit"));
  const after = bounds(label("english"));
  check(before.width === after.width && before.height === after.height &&
    before.left === after.left, "English text matches explicitly directed English geometry");
  check(getComputedStyle(label("heading")).unicodeBidi === "plaintext", "Mixed-script heading uses paragraph direction");
  const lines = [...label("lines").childNodes].filter(node => node.nodeType === Node.TEXT_NODE);
  check(lines.length === 3 && rtlOrder(lines[0]) &&
    bounds(lines[1], 0).left < bounds(lines[1], lines[1].textContent!.length - 1).left &&
    rtlOrder(lines[2]), "Separate paragraphs follow their own first strong letter");
  for (const id of ["short", "isolated-short"]) {
    check(getComputedStyle(label(id)).textOverflow === "ellipsis", `${id} draws ellipsis in the text box`);
    check(bounds(label("full-name")).width > label(id).clientWidth, `${id} constrains the full name`);
  }
  check(getComputedStyle(get("isolated-short").querySelector("bdi")!).unicodeBidi === "normal", "Sole implicit bdi participates in the truncating paragraph");
  check(getComputedStyle(get("mention").querySelector("bdi")!).unicodeBidi !== "normal", "An inline bdi remains isolated");
  for (const id of ["button", "checkbox-label", "tab", "radio", "select", "combobox", "table-start", "table-end"]) {
    check(getComputedStyle(label(id)).unicodeBidi === "plaintext", `${id} uses package-owned paragraph direction`);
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
