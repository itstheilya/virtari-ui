import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import "./src/virtari/styles/index.css";
import { Button } from "./src/virtari/components/button";
import { InputField } from "./src/virtari/components/input";
import { Checkbox } from "./src/virtari/components/checkbox";
import { Switch } from "./src/virtari/components/switch";
import { Card, CardContent } from "./src/virtari/components/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./src/virtari/components/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./src/virtari/components/tooltip";
import {
  Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxOptions, ComboboxTrigger,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "./src/virtari/components/select";
import { DataTable } from "./src/virtari/components/data-table";

const range = (count: number) => Array.from({ length: count }, (_, index) => index);
const people = range(5000).map((index) => ({ value: `p${index}`, label: `Person ${index}` }));
const rows = range(5000).map((index) => ({ id: `r${index}`, name: `Name ${index}`, team: index % 2 ? "Red" : "Blue", score: 5000 - index, city: `City ${index % 40}` }));
const columns = ["name", "team", "score", "city"].map((key) => ({ accessorKey: key, header: key }));

function Table({ virtual, size }: { virtual?: boolean; size: number }) {
  return (
    <div style={{ blockSize: 480 }}>
      <DataTable.Root columns={columns} data={rows} getRowId={(row: { id: string }) => row.id}
        defaultPagination={{ pageIndex: 0, pageSize: size }} virtualization={virtual ? { estimateRowSize: 40 } : undefined} style={{ blockSize: "100%" }}>
        <DataTable.ScrollArea><DataTable.Table><DataTable.Header /><DataTable.Body /></DataTable.Table></DataTable.ScrollArea>
      </DataTable.Root>
    </div>
  );
}

const scenarios: Record<string, () => ReactNode> = {
  "button x1000": () => range(1000).map((index) => <Button key={index}>Save {index}</Button>),
  "input field x300": () => range(300).map((index) => <InputField key={index} label={`Field ${index}`} />),
  "checkbox x500": () => range(500).map((index) => <Checkbox key={index} aria-label={`Check ${index}`} />),
  "switch x500": () => range(500).map((index) => <Switch key={index} aria-label={`Switch ${index}`} />),
  "tooltip x300": () => <TooltipProvider>{range(300).map((index) => (
    <Tooltip key={index}><TooltipTrigger asChild><Button>Tip {index}</Button></TooltipTrigger><TooltipContent>Tip</TooltipContent></Tooltip>
  ))}</TooltipProvider>,
  "select x200": () => range(200).map((index) => (
    <Select key={index} defaultValue="a"><SelectTrigger aria-label={`Select ${index}`}><SelectValue /></SelectTrigger>
      <SelectContent><SelectItem value="a">Alpha</SelectItem><SelectItem value="b">Beta</SelectItem><SelectItem value="c">Gamma</SelectItem></SelectContent></Select>
  )),
  "nested card x200": () => range(200).map((index) => <Card key={index}><CardContent><Card><CardContent>Card {index}</CardContent></Card></CardContent></Card>),
  "tabs x60": () => range(60).map((index) => (
    <Tabs key={index} defaultValue="a"><TabsList><TabsTrigger value="a">One</TabsTrigger><TabsTrigger value="b">Two</TabsTrigger><TabsTrigger value="c">Three</TabsTrigger></TabsList>
      <TabsContent value="a">First</TabsContent><TabsContent value="b">Second</TabsContent><TabsContent value="c">Third</TabsContent></Tabs>
  )),
  "combobox 5000, closed": () => <ComboboxCase />,
  "combobox 5000 virtualized, closed": () => <ComboboxCase virtualized />,
  "data table 5000 rows, page of 50": () => <Table size={50} />,
  "data table 5000 rows, page of 500": () => <Table size={500} />,
  "data table 5000 rows, virtualized": () => <Table size={5000} virtual />,
};

function ComboboxCase({ virtualized }: { virtualized?: boolean }) {
  return (
    <Combobox items={people} virtualized={virtualized}>
      <ComboboxTrigger aria-label="Person" />
      <ComboboxContent><ComboboxInput aria-label="Find a person" /><ComboboxList>
        <ComboboxOptions>{(item) => <ComboboxItem key={item.value} value={item.value}>{item.label}</ComboboxItem>}</ComboboxOptions>
      </ComboboxList></ComboboxContent>
    </Combobox>
  );
}

let rerender: (() => void) | undefined;
function Host({ name }: { name: string }) {
  const [tick, setTick] = useState(0);
  rerender = () => flushSync(() => setTick((value) => value + 1));
  return <div data-tick={tick} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{scenarios[name]()}</div>;
}

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
let root: ReturnType<typeof createRoot> | undefined;

Object.assign(window, {
  scenarioNames: Object.keys(scenarios),
  async mount(name: string) {
    const host = document.getElementById("root")!;
    const start = performance.now();
    root = createRoot(host);
    flushSync(() => root!.render(<Host name={name} />));
    await frame();
    return performance.now() - start;
  },
  async rerender() {
    const start = performance.now();
    rerender!();
    await frame();
    return performance.now() - start;
  },
  async unmount() {
    root?.unmount();
    await frame();
  },
});
