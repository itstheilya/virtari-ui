# Original documentation page

Source ID: `native/apps/example/src/pages/DataTablePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useMemo, useState } from "react";
import { View } from "react-native";
import IconArchive from "@tabler/icons-react-native/IconArchive";
import IconPin from "@tabler/icons-react-native/IconPin";
import IconTrash from "@tabler/icons-react-native/IconTrash";
import { Button } from "@virtari-packages/native-button";
import { useDirection } from "@virtari-packages/native-core";
import {
  ActionsCell, AvatarCell, DataTable, DateCell, EditableCell, NumberCell, StatusBadgeCell, rowDragColumn, selectColumn,
  type ColumnDef, type StatusTone,
} from "@virtari-packages/native-data-table";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

interface Order { id: string; customer: string; email: string; status: string; items: number; total: number; placed: string }
const NAMES = ["Ada Novak", "Omid Karimi", "Lena Fischer", "Tom Reed", "Sara Ahmadi", "Jun Mori", "Ines Costa", "Paul Weber"];
const STATUS: [string, StatusTone][] = [["Paid", "success"], ["Pending", "warning"], ["Refunded", "neutral"], ["Failed", "danger"]];
const makeOrders = (count: number, from = 0): Order[] => Array.from({ length: count }, (_, i) => {
  const n = from + i, name = NAMES[(n * 5) % NAMES.length]!;
  return { id: `#${1200 + n}`, customer: name, email: `${name.split(" ")[0]!.toLowerCase()}@example.com`, status: STATUS[(n * 7) % 4]![0], items: 1 + ((n * 3) % 9), total: 24 + ((n * 137) % 940), placed: new Date(2026, 0, 1 + ((n * 11) % 28)).toISOString() };
});
const tone = (status: string) => STATUS.find(([name]) => name === status)?.[1] ?? "neutral";
const initials = (name: string) => name.split(" ").map((part) => part[0]).join("");
const FEW = makeOrders(4);

const plain: ColumnDef<Order>[] = [
  { accessorKey: "customer", header: "Customer", size: 140 },
  { accessorKey: "status", header: "Status", size: 128, card: "badge", cell: ({ getValue }) => <StatusBadgeCell tone={tone(getValue())} label={getValue()} /> },
  { accessorKey: "total", header: "Total", size: 90, numeric: true, cell: ({ getValue }) => <NumberCell value={getValue()} format="currency" locale="en-US" fractionDigits={0} /> },
];

export function DataTablePage() {
  return (
    <>
      <Orders />
      <Swipe />
      <Endless />
      <Editing />
      <Totals />
      <Waiting />
    </>
  );
}

function Orders() {
  const [orders, setOrders] = useState(() => makeOrders(42));
  const columns = useMemo<ColumnDef<Order>[]>(() => [
    rowDragColumn<Order>(),
    selectColumn<Order>(),
    { accessorKey: "customer", header: "Customer", size: 210, cell: ({ row }) => <AvatarCell fallback={initials(row.original.customer)} primary={row.original.customer} secondary={row.original.email} /> },
    ...plain.slice(1),
    { accessorKey: "items", header: "Items", size: 90, numeric: true },
    { accessorKey: "placed", header: "Placed", size: 130, cell: ({ getValue }) => <DateCell value={getValue()} locale="en-GB" /> },
    { id: "actions", size: 52, align: "center", interactive: true, enableResizing: false, enableHiding: false, cell: ({ row }) => (
      <ActionsCell items={[{ id: "copy", label: "Duplicate" }, { id: "delete", label: "Delete", icon: IconTrash, tone: "danger", onSelect: () => setOrders((now) => now.filter((order) => order.id !== row.id)) }]} />
    ) },
  ], []);
  return (
    <Demo title="Orders" description="Tap a heading to sort, hold and drag it to move its column, drag its edge to resize. Drag a row by its grip, or press the grip for a menu. The same rows as a table, cards or a compact list.">
      <DataTable.Root<Order>
        columns={columns} data={orders} getRowId={(order) => order.id} getRowLabel={(order) => `${order.id}, ${order.customer}`}
        defaultPagination={{ pageIndex: 0, pageSize: 5 }} defaultColumnPinning={{ start: ["__drag", "select"] }}
        columnReorder onRowReorder={(move) => setOrders(move.data)}
      >
        <DataTable.Toolbar>
          <DataTable.SearchField placeholder="Search orders" />
          <DataTable.Filters.Select column="status" multiple />
          <DataTable.ViewModeToggle />
          <DataTable.SortMenu />
          <DataTable.ColumnVisibility />
        </DataTable.Toolbar>
        <DataTable.Views />
        <DataTable.Pagination pageSizeOptions={[5, 10, 20]} />
        <DataTable.BulkActions<Order>>
          {({ selectedRows, clearSelection }) => (
            <Button size="sm" color="danger" variant="soft" onPress={() => { const gone = new Set(selectedRows.map((row) => row.id)); setOrders((now) => now.filter((order) => !gone.has(order.id))); clearSelection(); }}>Delete</Button>
          )}
        </DataTable.BulkActions>
      </DataTable.Root>
    </Demo>
  );
}

function Swipe() {
  const [orders, setOrders] = useState(FEW);
  const [said, setSaid] = useState("Pull a row aside, hold it, or tap it.");
  const remove = (id: string) => { setOrders((now) => now.filter((order) => order.id !== id)); setSaid(`Removed ${id}`); };
  return (
    <Demo title="Swipe actions" description="For tables that fit the screen, and for cards.">
      <DataTable.Root<Order>
        columns={plain} data={orders} getRowId={(order) => order.id}
        onRowPress={(row) => setSaid(`Opened ${row.original.id}`)}
        swipeActions={(row) => ({
          start: [{ id: "pin", label: "Pin", icon: IconPin, color: "primary", onPress: () => setSaid(`Pinned ${row.id}`) }],
          end: [{ id: "archive", label: "Archive", icon: IconArchive, onPress: () => remove(row.id) }, { id: "delete", label: "Delete", icon: IconTrash, color: "danger", onPress: () => remove(row.id) }],
        })}
      >
        <DataTable.Table accessibilityLabel="Orders with swipe actions" />
        <Text size="2" tone="muted">{said}</Text>
      </DataTable.Root>
    </Demo>
  );
}

function Endless() {
  const [orders, setOrders] = useState(() => makeOrders(30));
  const [busy, setBusy] = useState(false);
  return (
    <Demo title="Endless rows" description={`${orders.length} of 300 loaded. Only the rows near the screen are drawn.`}>
      <DataTable.Root<Order>
        size="sm" striped bordered="none" virtualization={{ estimateRowSize: 37 }} columns={plain} data={orders} getRowId={(order) => order.id}
        hasMore={orders.length < 300} loadingMore={busy}
        onEndReached={() => { setBusy(true); setTimeout(() => { setOrders((now) => [...now, ...makeOrders(30, now.length)]); setBusy(false); }, 700); }}
      >
        {/* virtari-allow VDN003: sample viewport that the list scrolls in */}
        <DataTable.Table accessibilityLabel="Endless orders" style={{ height: 300 }} />
      </DataTable.Root>
    </Demo>
  );
}

function Editing() {
  const [orders, setOrders] = useState(FEW);
  const columns = useMemo<ColumnDef<Order>[]>(() => [
    plain[0]!,
    { accessorKey: "items", header: "Items", size: 100, numeric: true, interactive: true, cell: ({ cell }) => <EditableCell cell={cell} mode="number" /> },
    { accessorKey: "total", header: "Total", size: 120, numeric: true, interactive: true, cell: ({ cell }) => <EditableCell cell={cell} mode="number" format={(value) => `$${value}`} /> },
  ], []);
  return (
    <Demo title="Editing" description="Tap a number. Saving takes a moment, and anything over 1000 is refused.">
      <DataTable.Root<Order>
        bordered="grid" columns={columns} data={orders} getRowId={(order) => order.id}
        onCellEdit={async (row, columnId, next) => {
          await new Promise((done) => setTimeout(done, 600));
          if (Number(next) > 1000) throw new Error("Too much");
          setOrders((now) => now.map((order) => (order.id === row.id ? { ...order, [columnId]: next } : order)));
        }}
      >
        <DataTable.Table accessibilityLabel="Editable orders" />
      </DataTable.Root>
    </Demo>
  );
}

function Totals() {
  const persian = useDirection() === "rtl";
  const columns = useMemo<ColumnDef<Order>[]>(() => [
    { ...plain[0]!, footer: persian ? "جمع" : "Total" },
    { accessorKey: "total", header: "Total", numeric: true, footer: ({ table }) => `$${table.getFilteredRowModel().rows.reduce((sum, row) => sum + row.original.total, 0)}` },
  ], [persian]);
  return (
    <Demo title="Totals and cards" description="A footer in the same grid, and the same data as cards.">
      <DataTable.Root<Order> columns={columns} data={FEW} getRowId={(order) => order.id}><DataTable.Table accessibilityLabel="Totals" /></DataTable.Root>
      <DataTable.Root<Order> viewMode="cards" columns={[selectColumn<Order>(), ...plain]} data={FEW.slice(0, 2)} getRowId={(order) => order.id} defaultRowSelection={{ "#1200": true }} />
    </Demo>
  );
}

function Waiting() {
  const [state, setState] = useState<"loading" | "refreshing" | "empty">("loading");
  return (
    <Demo title="Loading and empty">
      <DemoRow>{(["loading", "refreshing", "empty"] as const).map((name) => <Button key={name} size="sm" variant={state === name ? "soft" : "ghost"} onPress={() => setState(name)}>{name}</Button>)}</DemoRow>
      <DataTable.Root<Order> columns={plain} data={state === "refreshing" ? FEW : []} loading={state !== "empty"}>
        <DataTable.Table accessibilityLabel="Loading example" emptyMessage="No orders yet" />
      </DataTable.Root>
      <View />
    </Demo>
  );
}

```
