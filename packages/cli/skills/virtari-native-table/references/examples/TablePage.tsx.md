# Original documentation page

Source ID: `native/apps/example/src/pages/TablePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useMemo, useState } from "react";
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import {
  Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow,
  type TableProps, type TableRowStyle, type TableSize, type TableSortDirection, type TableVariant,
} from "@virtari-packages/native-table";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const INVOICES = [
  { id: "INV-1042", client: "Northwind Studio", status: "Paid", due: "12 Jan", amount: 2400 },
  { id: "INV-1043", client: "Aria Labs", status: "Due", due: "18 Jan", amount: 860 },
  { id: "INV-1044", client: "Kite & Co", status: "Late", due: "2 Jan", amount: 12150 },
  { id: "INV-1045", client: "Omid Trading", status: "Paid", due: "21 Jan", amount: 540 },
];
const money = (value: number) => `$${value.toLocaleString("en-US")}`;
const VARIANTS: TableVariant[] = ["surface", "bordered", "plain", "ghost"];
const ROWS: TableRowStyle[] = ["divided", "striped", "none"];
const SIZES: TableSize[] = ["sm", "md", "lg"];

const Small = (props: TableProps) => (
  <Table {...props}>
    <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Status</TableHead><TableHead numeric>Amount</TableHead></TableRow></TableHeader>
    <TableBody>
      {INVOICES.slice(0, 3).map((row) => (
        <TableRow key={row.id}><TableCell>{row.id}</TableCell><TableCell>{row.status}</TableCell><TableCell numeric>{money(row.amount)}</TableCell></TableRow>
      ))}
    </TableBody>
  </Table>
);

export function TablePage() {
  const theme = useTheme();
  const [sort, setSort] = useState<{ by: "client" | "amount"; down: boolean }>({ by: "amount", down: true });
  const [picked, setPicked] = useState<string | null>("INV-1043");
  const [loading, setLoading] = useState(false);
  const sorted = useMemo(() => [...INVOICES].sort((a, b) => (sort.by === "amount" ? a.amount - b.amount : a.client.localeCompare(b.client)) * (sort.down ? -1 : 1)), [sort]);
  const direction = (by: typeof sort.by): TableSortDirection => (sort.by !== by ? "none" : sort.down ? "descending" : "ascending");
  const toggle = (by: typeof sort.by) => () => setSort((now) => ({ by, down: now.by === by ? !now.down : false }));
  return (
    <>
      <Demo title="Invoices" description="Scroll sideways: the first column stays. Tap a heading to sort and a row to select it.">
        <Table loading={loading}>
          <TableCaption>Invoices for January</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead sticky="start">Invoice</TableHead>
              <TableHead sortable sortDirection={direction("client")} onSort={toggle("client")}>Client</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Due</TableHead>
              <TableHead numeric sortable sortDirection={direction("amount")} onSort={toggle("amount")}>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((row) => (
              <TableRow key={row.id} selected={picked === row.id} onPress={() => setPicked(picked === row.id ? null : row.id)}>
                <TableCell>{row.id}</TableCell>
                <TableCell>{row.client}</TableCell>
                <TableCell><Text size="2" weight="medium" tone={row.status === "Paid" ? "success" : row.status === "Late" ? "danger" : "warning"}>{row.status}</Text></TableCell>
                <TableCell>{row.due}</TableCell>
                <TableCell numeric>{money(row.amount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow><TableCell>Total</TableCell><TableCell colSpan={3}>{""}</TableCell><TableCell numeric>{money(15950)}</TableCell></TableRow>
          </TableFooter>
        </Table>
        <DemoRow><Button size="sm" variant="soft" onPress={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>Reload</Button></DemoRow>
      </Demo>
      <Demo title="Frames">{VARIANTS.map((variant) => <Labelled key={variant} name={variant}><Small variant={variant} /></Labelled>)}</Demo>
      <Demo title="Rows">{ROWS.map((rows) => <Labelled key={rows} name={rows}><Small rows={rows} /></Labelled>)}</Demo>
      <Demo title="Sizes">{SIZES.map((size) => <Labelled key={size} name={size}><Small size={size} /></Labelled>)}</Demo>
      <Demo title="Density">
        <Labelled name="compact"><Small density="compact" /></Labelled>
        <Labelled name="comfortable"><Small density="comfortable" headerCase="sentence" /></Labelled>
      </Demo>
      <Demo title="Pinned header" description="With a height, the body scrolls under the header.">
        {/* virtari-allow VDN003: sample viewport that the table scrolls in */}
        <Table stickyHeader rows="striped" style={{ maxHeight: 220 }} accessibilityLabel="Office hours">
          <TableHeader><TableRow><TableHead>Day</TableHead><TableHead numeric>Opens</TableHead><TableHead numeric>Closes</TableHead></TableRow></TableHeader>
          <TableBody>
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day, index) => (
              <TableRow key={day}><TableCell>{day}</TableCell><TableCell numeric>{index > 4 ? "10:00" : "08:30"}</TableCell><TableCell numeric>{index > 4 ? "14:00" : "18:00"}</TableCell></TableRow>
            ))}
          </TableBody>
        </Table>
      </Demo>
      <Demo title="Long text" description="A fixed layout with one column that wraps.">
        <Table layout="fixed">
          <TableHeader><TableRow><TableHead width={104}>Plan</TableHead><TableHead>What you get</TableHead></TableRow></TableHeader>
          <TableBody>
            <TableRow><TableCell>Starter</TableCell><TableCell wrap>One workspace, three boards and a week of history.</TableCell></TableRow>
            <TableRow><TableCell>Team</TableCell><TableCell wrap>Everything in Starter, with unlimited boards, shared files and guest access.</TableCell></TableRow>
          </TableBody>
        </Table>
      </Demo>
      <View style={{ height: theme.space[4] }} />
    </>
  );
}

function Labelled({ name, children }: { name: string; children: React.ReactNode }) {
  const theme = useTheme();
  return <View style={{ gap: theme.spacing.labelGap }}><Text size="1" tone="muted">{name}</Text>{children}</View>;
}

```
