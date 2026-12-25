import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DataTable,
  DataTableFilterDrawer,
  LinkCell,
  createColumnHelper,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnOrderState,
  type FilterFieldDefinition,
  type FilterGroup,
  type Header,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
  type DataTableViewModeSetting,
} from "@virtari-packages/react-data-table";
import {
  DataTableCustomizeDrawer,
  DataTableDndProvider,
  type ColumnConfig,
} from "@virtari-packages/react-data-table/dnd";
import "@virtari-packages/react-data-table/styles";
import { Avatar } from "@virtari-packages/react-avatar";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@virtari-packages/react-drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@virtari-packages/react-dropdown-menu";
import { Input } from "@virtari-packages/react-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@virtari-packages/react-select";
import { Switch } from "@virtari-packages/react-switch";
import { toast } from "@virtari-packages/react-toast";
import {
  IconCalendar,
  IconChevronDown,
  IconFileText,
  IconLock,
  IconMail,
  IconPencil,
  IconRefresh,
  IconShield,
  IconTrash,
  IconUser,
  IconUserCheck,
  IconUserOff,
  IconX,
} from "@virtari-packages/react-icons";
import { ShowcaseShell, DOCS_STICKY_TOP_OFFSET } from "./_data-table-shared";

/* Types & mock data — 380 deterministic users */

type Role =
  | "Project Manager"
  | "UX Designer"
  | "Front-End Developer"
  | "Product Owner"
  | "Business Analyst"
  | "Data Analyst"
  | "Software Engineer"
  | "Marketing Specialist"
  | "Security Analyst"
  | "DevOps Engineer"
  | "System Architect";

type Status = "active" | "inactive";

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  status: Status;
  joinedAt: string;
  twoFA: boolean;
}

const ROLES: Role[] = [
  "Project Manager",
  "UX Designer",
  "Front-End Developer",
  "Product Owner",
  "Business Analyst",
  "Data Analyst",
  "Software Engineer",
  "Marketing Specialist",
  "Security Analyst",
  "DevOps Engineer",
  "System Architect",
];

const FIRST_NAMES = [
  "Liam", "Noah", "Isabella", "William", "James", "Benjamin", "Amelia",
  "Emma", "Olivia", "Ava", "Sophia", "Mia", "Lucas", "Alexander", "Harper",
  "Mason", "Ethan", "Logan", "Charlotte", "Mila", "Henry", "Ella", "Jack",
  "Grace", "Daniel", "Lily", "Owen", "Chloe", "Wyatt", "Zoey",
];

const LAST_NAMES = [
  "Smith", "Anderson", "Garcia", "Clark", "Hall", "Lewis", "Davis",
  "Johnson", "Brown", "Williams", "Jones", "Miller", "Young", "Wright",
  "Martinez", "Taylor", "Moore", "Jackson", "Thomas", "White", "Harris",
];

function rng(seed: number) {
  let x = seed | 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 1_000_000) / 1_000_000;
  };
}

function makeUsers(count: number): User[] {
  const r = rng(0x1f37c);
  const out: User[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[Math.floor(r() * FIRST_NAMES.length)]!;
    const last = LAST_NAMES[Math.floor(r() * LAST_NAMES.length)]!;
    out.push({
      id: i + 1,
      firstName: first,
      lastName: last,
      email: `${last.toLowerCase()}${i > 0 ? i : ""}@example.com`,
      role: ROLES[Math.floor(r() * ROLES.length)]!,
      status: r() < 0.85 ? "active" : "inactive",
      twoFA: r() < 0.7,
      joinedAt: new Date(
        now - Math.floor(r() * 36 * 30 * 24 * 3600 * 1000),
      ).toISOString(),
    });
  }
  return out;
}

function initials(first: string, last: string) {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

function formatJoined(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d
    .toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();
  return `${date}, ${time}`;
}

/* Default column config (drives the Customize drawer) */

const DEFAULT_COLUMN_CONFIG: ColumnConfig[] = [
  { id: "name", label: "Full name", icon: <IconUser size={14} stroke={1.75} aria-hidden />, visible: true },
  { id: "email", label: "Email", icon: <IconMail size={14} stroke={1.75} aria-hidden />, visible: true },
  { id: "role", label: "Role", icon: <IconShield size={14} stroke={1.75} aria-hidden />, visible: true },
  { id: "status", label: "Status", icon: <IconUserCheck size={14} stroke={1.75} aria-hidden />, visible: true },
  { id: "joinedAt", label: "Joined date", icon: <IconCalendar size={14} stroke={1.75} aria-hidden />, visible: true },
  { id: "twoFA", label: "2F Auth", icon: <IconLock size={14} stroke={1.75} aria-hidden />, visible: true },
];

const STORAGE_KEY = "vds:demo:users-table-columns";
const SHOW_REFRESH_ACTION = false;

const AVAILABLE_FILTERS: FilterFieldDefinition[] = [
  {
    id: "role",
    label: "Role",
    type: "select",
    category: "shown",
    options: ROLES.map((r) => ({ label: r, value: r })),
  },
  {
    id: "status",
    label: "Status",
    type: "select",
    category: "shown",
    options: [
      { label: "Active", value: "active" },
      { label: "Inactive", value: "inactive" },
    ],
  },
  {
    id: "twoFA",
    label: "2F Auth",
    type: "select",
    category: "shown",
    options: [
      { label: "Enabled", value: true },
      { label: "Disabled", value: false },
    ],
  },
  { id: "joinedAt", label: "Joined date", type: "date", category: "popular" },
  { id: "email", label: "Email", type: "text", category: "popular" },
];

function filterGroupsToColumnFilters(groups: FilterGroup[]): ColumnFiltersState {
  const out: ColumnFiltersState = [];
  const seen = new Set<string>();
  for (const g of groups) {
    for (const c of g.conditions) {
      if (seen.has(c.fieldId)) continue;
      if (c.value === undefined || c.value === null || c.value === "") continue;
      seen.add(c.fieldId);
      out.push({ id: c.fieldId, value: c.value });
    }
  }
  return out;
}

function sameColumnConfig(a: ColumnConfig[], b: ColumnConfig[]) {
  if (a.length !== b.length) return false;
  return a.every((column, index) => {
    const next = b[index];
    return next?.id === column.id && next.visible === column.visible;
  });
}

function sameColumnOrder(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

/* Page */

const ch = createColumnHelper<User>();

export function DataTableUsersPage() {
  /* Data */
  const [data, setData] = useState<User[]>(() => makeUsers(380));
  const [loading, setLoading] = useState(false);

  /* Table state — controlled */
  const [viewMode, setViewMode] = useState<DataTableViewModeSetting>("auto");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnOrderUser, setColumnOrderUser] = useState<ColumnOrderState | null>(null);

  /* Column config (with localStorage persistence) */
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(() => {
    if (typeof window === "undefined") return DEFAULT_COLUMN_CONFIG;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return DEFAULT_COLUMN_CONFIG;
      const parsed = JSON.parse(saved) as { id: string; visible: boolean }[];
      /* Re-merge with default to keep icons/labels fresh, preserve order+visibility. */
      const map = new Map(DEFAULT_COLUMN_CONFIG.map((c) => [c.id, c]));
      const ordered: ColumnConfig[] = [];
      for (const p of parsed) {
        const def = map.get(p.id);
        if (def) {
          ordered.push({ ...def, visible: p.visible });
          map.delete(p.id);
        }
      }
      for (const left of map.values()) ordered.push(left);
      return ordered;
    } catch {
      return DEFAULT_COLUMN_CONFIG;
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(
          columnConfig.map((c) => ({ id: c.id, visible: c.visible })),
        ),
      );
    } catch {
      /* noop */
    }
  }, [columnConfig]);

  /* Derive TanStack columnVisibility + columnOrder from config */
  const columnVisibility = useMemo<VisibilityState>(() => {
    const out: VisibilityState = {};
    for (const c of columnConfig) out[c.id] = c.visible;
    return out;
  }, [columnConfig]);

  /* Default order from customize drawer; user DnD reorder overrides it. */
  const columnOrderDefault = useMemo<string[]>(
    () => ["__select", ...columnConfig.map((c) => c.id), "__actions"],
    [columnConfig],
  );
  const columnOrder = columnOrderUser ?? columnOrderDefault;
  const isLayoutCustomized = useMemo(
    () =>
      !sameColumnConfig(columnConfig, DEFAULT_COLUMN_CONFIG) ||
      (columnOrderUser !== null &&
        !sameColumnOrder(columnOrderUser, columnOrderDefault)),
    [columnConfig, columnOrderDefault, columnOrderUser],
  );

  const handleColumnsChange = (next: ColumnConfig[]) => {
    setColumnConfig(next);
    setColumnOrderUser(null);
  };

  /* Drawer states */
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [quickEdit, setQuickEdit] = useState<User | null>(null);

  /* Filter drawer state — source of truth; columnFilters derives from it. */
  const [filterGroups, setFilterGroups] = useState<FilterGroup[]>([]);

  const handleApplyFilters = (groups: FilterGroup[]) => {
    setFilterGroups(groups);
    setColumnFilters(filterGroupsToColumnFilters(groups));
  };

  /* Mutations */

  const handleRefresh = () => {
    setLoading(true);
    window.setTimeout(() => {
      setData(makeUsers(380));
      setLoading(false);
      toast.success("Refreshed", "Loaded the latest user data.");
    }, 600);
  };

  const handleExport = (format: "csv" | "excel" | "json" | "pdf") => {
    toast.info(`Export — ${format.toUpperCase()}`, "Demo action — no file produced.");
  };

  const handleAddUser = (u: Omit<User, "id">) => {
    setData((prev) => [
      { ...u, id: prev.length === 0 ? 1 : prev[0]!.id - 1 },
      ...prev,
    ]);
    setAddUserOpen(false);
    toast.success("User added", `${u.firstName} ${u.lastName} created.`);
  };

  const handleSaveQuickEdit = (next: User) => {
    setData((prev) => prev.map((u) => (u.id === next.id ? next : u)));
    setQuickEdit(null);
    toast.success("Saved", `Updated ${next.firstName} ${next.lastName}.`);
  };

  const handleDelete = (ids: number[]) => {
    setData((prev) => prev.filter((u) => !ids.includes(u.id)));
    setRowSelection({});
    toast.success(
      `Deleted ${ids.length} user${ids.length === 1 ? "" : "s"}`,
      "Demo action.",
    );
  };

  const handleDeactivate = (ids: number[]) => {
    setData((prev) =>
      prev.map((u) => (ids.includes(u.id) ? { ...u, status: "inactive" } : u)),
    );
    setRowSelection({});
    toast.success(
      `Deactivated ${ids.length} user${ids.length === 1 ? "" : "s"}`,
      "Demo action.",
    );
  };

  /* Filters wiring */

  const setFilter = (id: string, value: unknown) => {
    setColumnFilters((prev) => {
      const others = prev.filter((c) => c.id !== id);
      if (value === undefined || value === null || value === "") return others;
      return [...others, { id, value }];
    });
    setFilterGroups((prev) =>
      prev
        .map((g) => ({
          ...g,
          conditions: g.conditions.filter((c) => c.fieldId !== id),
        }))
        .filter((g) => g.conditions.length > 0),
    );
  };

  /* Columns */

  const columns = useMemo<ColumnDef<User, any>[]>(
    () => [
      {
        id: "__select",
        size: 44,
        enableSorting: false,
        enableResizing: false,
        enableHiding: false,
        header: () => <DataTable.SelectAllCheckbox scope="page" />,
        cell: ({ row }) => <DataTable.RowSelectCheckbox row={row} />,
      },
      ch.accessor((u) => `${u.firstName} ${u.lastName}`, {
        id: "name",
        header: "Full name",
        size: 230,
        enableSorting: true,
        sortingFn: "text",
        cell: ({ row }) => {
          const u = row.original;
          const full = `${u.firstName} ${u.lastName}`;
          return (
            <button
              type="button"
              className="docs-row-link docs-users-name-cell"
              onClick={() => setQuickEdit(u)}
            >
              <Avatar
                fallback={initials(u.firstName, u.lastName)}
                size="sm"
                color="auto"
                colorKey={full}
              />
              <span className="docs-users-name-cell-text">{full}</span>
            </button>
          );
        },
      }),
      ch.accessor("email", {
        id: "email",
        header: "Email",
        meta: { card: "subtitle" },
        size: 220,
        enableSorting: true,
        cell: ({ getValue }) => {
          const v = getValue<string>();
          return <LinkCell href={`mailto:${v}`}>{v}</LinkCell>;
        },
      }),
      ch.accessor("role", {
        id: "role",
        header: "Role",
        size: 200,
        enableSorting: true,
        filterFn: "equalsString",
        cell: ({ getValue }) => (
          <span style={{ color: "inherit" }}>{getValue<Role>()}</span>
        ),
      }),
      ch.accessor("status", {
        id: "status",
        header: "Status",
        meta: { card: "badge" },
        size: 130,
        enableSorting: true,
        filterFn: "equalsString",
        cell: ({ getValue }) => {
          const v = getValue<Status>();
          return (
            <Badge
              color={v === "active" ? "success" : "danger"}
              variant="soft"
              size="sm"
              dot
            >
              {v === "active" ? "Active" : "Inactive"}
            </Badge>
          );
        },
      }),
      ch.accessor("joinedAt", {
        id: "joinedAt",
        header: "Joined date",
        size: 200,
        enableSorting: true,
        sortingFn: "datetime",
        cell: ({ getValue }) => (
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {formatJoined(getValue<string>())}
          </span>
        ),
      }),
      ch.accessor("twoFA", {
        id: "twoFA",
        header: "2F Auth",
        size: 130,
        enableSorting: true,
        filterFn: (row, id, value) => row.getValue<boolean>(id) === value,
        cell: ({ getValue }) => {
          const enabled = getValue<boolean>();
          return (
            <Badge
              color={enabled ? "success" : "neutral"}
              variant="soft"
              size="sm"
              shape="square"
            >
              {enabled ? "Enabled" : "Disabled"}
            </Badge>
          );
        },
      }),
      {
        id: "__actions",
        size: 56,
        enableSorting: false,
        enableResizing: false,
        enableHiding: false,
        header: () => null,
        meta: { label: "Actions" },
        cell: ({ row }) => {
          const u = row.original;
          return (
            <DataTable.Cells.Actions
              items={[
                {
                  id: "edit",
                  label: "Edit",
                  icon: <IconPencil size={16} stroke={1.75} aria-hidden />,
                  onSelect: () => setQuickEdit(u),
                },
                {
                  id: "delete",
                  label: "Delete",
                  icon: <IconTrash size={16} stroke={1.75} aria-hidden />,
                  tone: "danger",
                  separatorBefore: true,
                  onSelect: () => handleDelete([u.id]),
                },
              ]}
            />
          );
        },
      },
    ],
    [],
  );
  /* Render */

  return (
    <ShowcaseShell
      title="Users management"
      description="Production-grade showcase — composed entirely from DataTable primitives. Search, filter drawer, customize columns, bulk actions, table, cards and list views, draggable columns, a menu on every column, and persistent column layout."
    >
      <DataTable.Root
        columns={columns}
        data={data}
        size="md"
        bordered="rows"
        stickyHeader
        columnMenu
        columnResizeMode="onChange"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        getRowId={(row) => String(row.id)}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        sorting={sorting}
        onSortingChange={setSorting}
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
        columnFilters={columnFilters}
        onColumnFiltersChange={setColumnFilters}
        columnVisibility={columnVisibility}
        columnOrder={columnOrder}
        defaultColumnPinning={{ left: ["__select"], right: ["__actions"] }}
        defaultPagination={{ pageIndex: 0, pageSize: 15 }}
      >
        {/* Toolbar (row 1) */}
        <DataTable.Toolbar sticky="smart" stickyOffset={DOCS_STICKY_TOP_OFFSET}>
          <DataTable.ViewModeToggle />

          <div style={{ flex: 1 }} aria-hidden />

          <DataTable.SearchField
            value={globalFilter}
            onValueChange={setGlobalFilter}
            inputSize="md"
            placeholder="Search"
            aria-label="Search users"
          />

          <DataTable.CustomizeButton
            label={isLayoutCustomized ? "Customized" : "Customize"}
            variant={isLayoutCustomized ? "soft" : "ghost"}
            size="md"
            intent="neutral"
            onClick={() => setCustomizeOpen(true)}
          />

          {SHOW_REFRESH_ACTION && (
            <Button
              variant="ghost"
              color="contrast"
              size="md"
              aria-label="Refresh"
              onClick={handleRefresh}
              disabled={loading}
            >
              <IconRefresh
                size={14}
                stroke={1.75}
                aria-hidden
                style={
                  loading
                    ? { animation: "vds-docs-spin 0.9s linear infinite" }
                    : undefined
                }
              />
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <DataTable.ExportButton
                size="md"
                trailingIcon={
                  <IconChevronDown size={12} stroke={1.75} aria-hidden />
                }
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6}>
              <DropdownMenuLabel>Export as</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => handleExport("csv")}>
                <IconFileText size={14} stroke={1.75} aria-hidden />
                <span>CSV</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => handleExport("excel")}>
                <IconFileText size={14} stroke={1.75} aria-hidden />
                <span>Excel</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => handleExport("json")}>
                <IconFileText size={14} stroke={1.75} aria-hidden />
                <span>JSON</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => handleExport("pdf")}>
                <IconFileText size={14} stroke={1.75} aria-hidden />
                <span>PDF</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DataTable.AddButton
            label="Add User"
            size="md"
            onClick={() => setAddUserOpen(true)}
          />
        </DataTable.Toolbar>

        {/* Filter bar (row 2) — chips for active filters */}
        <ActiveFilterBar
          columnFilters={columnFilters}
          onRemove={(id) => setFilter(id, undefined)}
          onAdd={() => setFilterDrawerOpen(true)}
        />

        {/* Body — Views switches Table/Board/List based on viewMode */}
        <DataTableDndProvider onColumnOrderChange={setColumnOrderUser}>
          <DataTable.Views
            emptyMessage="No users match your filters."
            table={
              <>
                <DataTable.ScrollArea>
                  <DataTable.Table>
                    <DataTable.Header stickyOffset={DOCS_STICKY_TOP_OFFSET} />
                    <DataTable.Body emptyMessage="No users match your filters." />
                  </DataTable.Table>
                </DataTable.ScrollArea>
                <DataTable.ColumnGuide />
              </>
            }
          />
        </DataTableDndProvider>

        {/* Bulk actions */}
        <DataTable.BulkActions.Root
          sticky
        >
          {({ selectedRows, selectedCount, clearSelection }) => {
            const ids = selectedRows.map((r) => (r.original as User).id);
            return (
              <>
                <span className="vds-data-table-bulk-count">
                  {selectedCount} selected
                </span>
                <div style={{ flex: 1 }} aria-hidden />
                <Button
                  variant="ghost"
                  color="warning"
                  size="sm"
                  leftSection={<IconUserOff size={14} stroke={1.75} aria-hidden />}
                  onClick={() => handleDeactivate(ids)}
                >
                  Deactivate
                </Button>
                <Button
                  variant="ghost"
                  color="danger"
                  size="sm"
                  leftSection={<IconTrash size={14} stroke={1.75} aria-hidden />}
                  onClick={() => handleDelete(ids)}
                >
                  Delete
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  leftSection={<IconX size={14} stroke={1.75} aria-hidden />}
                  onClick={clearSelection}
                >
                  Clear
                </Button>
              </>
            );
          }}
        </DataTable.BulkActions.Root>

        {/* ───── Pagination ───── */}
        <DataTable.Pagination
          pageSizeOptions={[10, 15, 25, 50, 100]}
          sticky
        />

        {loading && <DataTable.LoadingOverlay open label="Refreshing..." />}
      </DataTable.Root>

      {/* ───── Filter drawer ───── */}
      <DataTableFilterDrawer
        open={filterDrawerOpen}
        onOpenChange={setFilterDrawerOpen}
        availableFilters={AVAILABLE_FILTERS}
        filterGroups={filterGroups}
        onApplyFilters={handleApplyFilters}
      />

      {/* ───── Customize drawer (column visibility + reorder via DnD) ───── */}
      <DataTableCustomizeDrawer
        open={customizeOpen}
        onOpenChange={setCustomizeOpen}
        columns={columnConfig}
        onColumnsChange={handleColumnsChange}
        defaultColumns={DEFAULT_COLUMN_CONFIG}
      />

      {/* ───── Add User drawer ───── */}
      <AddUserDrawer
        open={addUserOpen}
        onOpenChange={setAddUserOpen}
        onSubmit={handleAddUser}
      />

      {/* ───── Quick Edit drawer ───── */}
      <QuickEditDrawer
        user={quickEdit}
        onOpenChange={(open) => !open && setQuickEdit(null)}
        onSave={handleSaveQuickEdit}
      />
    </ShowcaseShell>
  );
}

function ActiveFilterBar({
  columnFilters,
  onRemove,
  onAdd,
}: {
  columnFilters: ColumnFiltersState;
  onRemove: (id: string) => void;
  onAdd: () => void;
}) {
  const labelFor = (id: string) => {
    switch (id) {
      case "role":
        return "Role";
      case "status":
        return "Status";
      case "twoFA":
        return "2F Auth";
      default:
        return id;
    }
  };
  const renderValue = (id: string, v: unknown): string => {
    if (id === "twoFA") return v ? "Enabled" : "Disabled";
    if (id === "status") return v === "active" ? "Active" : "Inactive";
    return String(v);
  };
  const iconFor = (id: string): ReactNode | undefined => {
    switch (id) {
      case "role":
        return <IconUser size={12} stroke={1.75} />;
      case "status":
        return <IconShield size={12} stroke={1.75} />;
      case "twoFA":
        return <IconLock size={12} stroke={1.75} />;
      default:
        return undefined;
    }
  };

  return (
    <DataTable.FilterBar
      sticky="smart"
      stickyOffset={DOCS_STICKY_TOP_OFFSET}
      filters={columnFilters.map((f) => ({
        id: f.id,
        icon: iconFor(f.id),
        label: labelFor(f.id),
        value: renderValue(f.id, f.value),
      }))}
      onFilterClick={onAdd}
      onRemoveFilter={onRemove}
      onAddFilter={onAdd}
    />
  );

}

/* Add User drawer — vds Drawer + Inputs + Select + Switch */

function AddUserDrawer({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (u: Omit<User, "id">) => void;
}) {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Front-End Developer");
  const [active, setActive] = useState(true);
  const [twoFA, setTwoFA] = useState(true);

  useEffect(() => {
    if (open) {
      setFirst("");
      setLast("");
      setEmail("");
      setRole("Front-End Developer");
      setActive(true);
      setTwoFA(true);
    }
  }, [open]);

  const canSubmit = first.trim() && last.trim() && email.trim().includes("@");

  return (
    <Drawer
      direction="right"
      open={open}
      onOpenChange={onOpenChange}
      sizeMode="fixed"
      size="min(28rem, 95vw)"
    >
      <DrawerContent aria-label="Add new user">
        <DrawerHeader>
          <DrawerTitle>Add new user</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <div style={fieldStackStyle}>
            <Field label="First name">
              <Input
                inputSize="md"
                value={first}
                onChange={(e) => setFirst(e.target.value)}
                placeholder="e.g. Liam"
                autoFocus
              />
            </Field>
            <Field label="Last name">
              <Input
                inputSize="md"
                value={last}
                onChange={(e) => setLast(e.target.value)}
                placeholder="e.g. Smith"
              />
            </Field>
            <Field label="Email">
              <Input
                inputSize="md"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
              />
            </Field>
            <Field label="Role">
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger size="md">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Status">
              <ToggleRow
                label={active ? "Active" : "Inactive"}
                checked={active}
                onChange={setActive}
              />
            </Field>
            <Field label="2F Authentication">
              <ToggleRow
                label={twoFA ? "Enabled" : "Disabled"}
                checked={twoFA}
                onChange={setTwoFA}
              />
            </Field>
          </div>
        </DrawerBody>
        <DrawerFooter>
          <div style={drawerFooterStyle}>
            <Button
              variant="ghost"
              size="md"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              variant="solid"
              color="primary"
              size="md"
              disabled={!canSubmit}
              onClick={() =>
                onSubmit({
                  firstName: first.trim(),
                  lastName: last.trim(),
                  email: email.trim(),
                  role,
                  status: active ? "active" : "inactive",
                  twoFA,
                  joinedAt: new Date().toISOString(),
                })
              }
            >
              Create user
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/* Quick edit drawer */

function QuickEditDrawer({
  user,
  onOpenChange,
  onSave,
}: {
  user: User | null;
  onOpenChange: (o: boolean) => void;
  onSave: (u: User) => void;
}) {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Front-End Developer");
  const [active, setActive] = useState(true);
  const [twoFA, setTwoFA] = useState(true);

  useEffect(() => {
    if (user) {
      setFirst(user.firstName);
      setLast(user.lastName);
      setEmail(user.email);
      setRole(user.role);
      setActive(user.status === "active");
      setTwoFA(user.twoFA);
    }
  }, [user]);

  const open = user !== null;

  return (
    <Drawer
      direction="right"
      open={open}
      onOpenChange={onOpenChange}
      sizeMode="fixed"
      size="min(28rem, 95vw)"
    >
      <DrawerContent aria-label="Quick edit user">
        <DrawerHeader>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--vds-space-3, 0.75rem)",
            }}
          >
            {user && (
              <Avatar
                fallback={initials(user.firstName, user.lastName)}
                size="md"
                color="auto"
                colorKey={`${user.firstName} ${user.lastName}`}
              />
            )}
            <div>
              <DrawerTitle>Quick edit</DrawerTitle>
              {user && (
                <div
                  style={{
                    fontSize: "var(--vds-text-xs, 0.75rem)",
                    color: "var(--vds-color-text-muted, #9ca3af)",
                  }}
                >
                  ID #{user.id}
                </div>
              )}
            </div>
          </div>
        </DrawerHeader>
        <DrawerBody>
          <div style={fieldStackStyle}>
            <Field label="First name">
              <Input
                inputSize="md"
                value={first}
                onChange={(e) => setFirst(e.target.value)}
              />
            </Field>
            <Field label="Last name">
              <Input
                inputSize="md"
                value={last}
                onChange={(e) => setLast(e.target.value)}
              />
            </Field>
            <Field label="Email">
              <Input
                inputSize="md"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Role">
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger size="md">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Status">
              <ToggleRow
                label={active ? "Active" : "Inactive"}
                checked={active}
                onChange={setActive}
              />
            </Field>
            <Field label="2F Authentication">
              <ToggleRow
                label={twoFA ? "Enabled" : "Disabled"}
                checked={twoFA}
                onChange={setTwoFA}
              />
            </Field>
          </div>
        </DrawerBody>
        <DrawerFooter>
          <div style={drawerFooterStyle}>
            <Button
              variant="ghost"
              size="md"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              variant="solid"
              color="primary"
              size="md"
              onClick={() => {
                if (!user) return;
                onSave({
                  ...user,
                  firstName: first.trim(),
                  lastName: last.trim(),
                  email: email.trim(),
                  role,
                  status: active ? "active" : "inactive",
                  twoFA,
                });
              }}
            >
              Save changes
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/* Helpers */

const fieldStackStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "var(--vds-space-4, 1rem)",
};

const drawerFooterStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "var(--vds-space-2, 0.5rem)",
  inlineSize: "100%",
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--vds-space-1-5, 0.375rem)",
      }}
    >
      <span
        style={{
          fontSize: "var(--vds-text-xs, 0.75rem)",
          fontWeight: "var(--vds-font-weight-medium, 500)",
          color: "var(--vds-color-text-muted, #9ca3af)",
        }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "var(--vds-space-3, 0.75rem)",
        padding: "var(--vds-space-2, 0.5rem) var(--vds-space-3, 0.75rem)",
        background:
          "var(--vds-color-surface-raised, var(--vds-color-bg-subtle, rgba(255,255,255,0.04)))",
        border:
          "1px solid var(--vds-color-border-muted, var(--vds-color-border, rgba(255,255,255,0.08)))",
        borderRadius: "var(--vds-radius-nav-item, 0.375rem)",
      }}
    >
      <span style={{ fontSize: "var(--vds-text-sm, 0.875rem)" }}>{label}</span>
      <Switch
        checked={checked}
        onCheckedChange={(c) => onChange(Boolean(c))}
        aria-label={label}
      />
    </div>
  );
}
