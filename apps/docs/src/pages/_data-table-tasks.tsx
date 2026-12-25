import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AvatarCell,
  DataTable,
  DateCell,
  NumberCell,
  StatusBadgeCell,
  createColumnHelper,
  type ColumnDef,
  type DataTableLabels,
  type DataTableViewModeSetting,
  type StatusTone,
} from "@virtari-packages/react-data-table";
import { DataTableDndProvider, rowDragColumn } from "@virtari-packages/react-data-table/dnd";
import { Badge } from "@virtari-packages/react-badge";

type Stage = "todo" | "doing" | "review" | "done";

interface Task {
  id: string;
  title: string;
  owner: string;
  stage: Stage;
  priority: "high" | "normal" | "low";
  estimate: number;
  due: string;
}

const STAGES: Stage[] = ["todo", "doing", "review", "done"];

const STAGE_COLOR = {
  todo: "neutral",
  doing: "info",
  review: "warning",
  done: "success",
} as const;

const PRIORITY_TONE: Record<Task["priority"], StatusTone> = {
  high: "danger",
  normal: "info",
  low: "neutral",
};

const TASKS: [en: string, fa: string][] = [
  ["Redesign the checkout page", "بازطراحی صفحه پرداخت"],
  ["Fix the login error on Safari", "رفع خطای ورود در سافاری"],
  ["Write the release notes", "نوشتن یادداشت انتشار"],
  ["Move invoices to the new API", "انتقال فاکتورها به API جدید"],
  ["Test card payments in euros", "تست پرداخت کارتی با یورو"],
  ["Shorten the sign-up form", "کوتاه کردن فرم ثبت‌نام"],
  ["Add search to the orders list", "افزودن جستجو به لیست سفارش‌ها"],
  ["Review the privacy text", "بازبینی متن حریم خصوصی"],
  ["Speed up the product images", "سریع‌تر کردن عکس محصول‌ها"],
  ["Update the help center", "به‌روزرسانی مرکز راهنما"],
];

const OWNERS: [en: string, fa: string][] = [
  ["Sara Ahmadi", "سارا احمدی"],
  ["Omid Karimi", "امید کریمی"],
  ["Lina Weber", "لینا وبر"],
  ["Noah Clark", "نوآ کلارک"],
];

const WORDS = {
  en: {
    title: "Task",
    owner: "Owner",
    stage: "Stage",
    priority: "Priority",
    estimate: "Hours",
    due: "Due",
    search: "Search tasks",
    empty: "No tasks match your search.",
    stages: { todo: "To do", doing: "In progress", review: "In review", done: "Done" },
    priorities: { high: "High", normal: "Normal", low: "Low" },
  },
  fa: {
    title: "کار",
    owner: "مسئول",
    stage: "مرحله",
    priority: "اولویت",
    estimate: "ساعت",
    due: "مهلت",
    search: "جستجوی کارها",
    empty: "کاری با این جستجو پیدا نشد.",
    stages: { todo: "برای انجام", doing: "در حال انجام", review: "در بازبینی", done: "انجام‌شده" },
    priorities: { high: "زیاد", normal: "معمولی", low: "کم" },
  },
};

const PERSIAN: Partial<DataTableLabels> = {
  search: "جستجو",
  searchTable: "جستجو در جدول",
  clearSearch: "پاک کردن جستجو",
  selectRow: "انتخاب ردیف",
  selectPage: "انتخاب همه ردیف‌های این صفحه",
  selected: (count) => `${count.toLocaleString("fa")} مورد انتخاب شد`,
  bulkActions: (count) => `کارهای گروهی، ${count.toLocaleString("fa")} مورد`,
  clearSelection: "لغو انتخاب",
  viewMode: "نوع نمایش",
  tableView: "جدول",
  cardsView: "کارت",
  listView: "لیست",
  boardView: "برد",
  emptyLane: "خالی است",
  laneCount: (count) => count.toLocaleString("fa"),
  resizeColumn: (name) => `تغییر پهنای ستون ${name}`,
  columnMenu: (name) => `گزینه‌های ستون ${name}`,
  sortAscending: "مرتب‌سازی از کم به زیاد",
  sortDescending: "مرتب‌سازی از زیاد به کم",
  clearSort: "لغو مرتب‌سازی",
  pinStart: "سنجاق به ابتدا",
  pinEnd: "سنجاق به انتها",
  unpin: "برداشتن سنجاق",
  moveToStart: "بردن به ابتدا",
  moveToEnd: "بردن به انتها",
  fitColumn: "هم‌اندازه با محتوا",
  hideColumn: "پنهان کردن ستون",
  dragHint: "برای جابه‌جایی بکشید، یا Alt را با کلید جهت بزنید.",
  moveRow: (name) => `جابه‌جایی ${name}`,
  moveUp: "یکی بالاتر",
  moveDown: "یکی پایین‌تر",
  moveToTop: "بردن به اول",
  moveToBottom: "بردن به آخر",
  moveToLane: "انتقال به",
  sortedRowsStay: "برای جابه‌جایی ردیف‌ها، مرتب‌سازی را لغو کنید",
  picked: (name) => `${name} در حال جابه‌جایی است.`,
  moved: (name, position, total) =>
    `${name} به جای ${position.toLocaleString("fa")} از ${total.toLocaleString("fa")} رفت.`,
  movedToLane: (name, lane) => `${name} به ${lane} رفت.`,
  moveCancelled: (name) => `${name} جابه‌جا نشد.`,
};

function makeTasks(fa: boolean): Task[] {
  const text = fa ? 1 : 0;
  return TASKS.map((title, index) => ({
    id: `T-${101 + index}`,
    title: title[text],
    owner: OWNERS[(index * 3) % OWNERS.length]![text],
    stage: STAGES[(index * 7) % 4]!,
    priority: (["high", "normal", "low"] as const)[(index * 5) % 3]!,
    estimate: 2 + ((index * 5) % 13),
    due: `2026-0${1 + (index % 3)}-${String(3 + ((index * 5) % 24)).padStart(2, "0")}`,
  }));
}

const helper = createColumnHelper<Task>();

/** One set of rows in four views. Rows, columns and cards can all be dragged. */
export function TasksExample({ view = "table" }: { view?: DataTableViewModeSetting }) {
  const { i18n } = useTranslation();
  const fa = i18n.language.startsWith("fa");
  /* Another language is another set of rows, so the example starts again. */
  return <Tasks key={fa ? "fa" : "en"} fa={fa} view={view} />;
}

function Tasks({ fa, view }: { fa: boolean; view: DataTableViewModeSetting }) {
  const words = fa ? WORDS.fa : WORDS.en;
  const [data, setData] = useState(() => makeTasks(fa));
  const columns = useMemo<ColumnDef<Task, any>[]>(
    () => [
      rowDragColumn<Task>(),
      {
        id: "__select",
        size: 44,
        enableSorting: false,
        enableResizing: false,
        enableHiding: false,
        header: () => <DataTable.SelectAllCheckbox />,
        cell: ({ row }) => <DataTable.RowSelectCheckbox row={row} />,
      },
      helper.accessor("title", { header: words.title, size: 260 }),
      helper.accessor("owner", {
        header: words.owner,
        size: 190,
        cell: ({ getValue }) => (
          <AvatarCell fallback={getValue<string>().slice(0, 1)} primary={getValue<string>()} />
        ),
      }),
      helper.accessor("stage", {
        header: words.stage,
        size: 140,
        meta: { card: "badge" },
        cell: ({ getValue }) => (
          <Badge color={STAGE_COLOR[getValue<Stage>()]} size="sm">
            {words.stages[getValue<Stage>()]}
          </Badge>
        ),
      }),
      helper.accessor("priority", {
        header: words.priority,
        size: 130,
        meta: { card: "badge" },
        cell: ({ getValue }) => (
          <StatusBadgeCell
            variant="text"
            tone={PRIORITY_TONE[getValue<Task["priority"]>()]}
            label={words.priorities[getValue<Task["priority"]>()]}
          />
        ),
      }),
      helper.accessor("estimate", {
        header: words.estimate,
        size: 110,
        cell: ({ getValue }) => <NumberCell value={getValue<number>()} locale={fa ? "fa" : "en"} />,
      }),
      helper.accessor("due", {
        header: words.due,
        size: 150,
        cell: ({ getValue }) => <DateCell value={getValue<string>()} locale={fa ? "fa" : "en"} />,
      }),
    ],
    [fa, words],
  );

  return (
    <DataTable.Root
      columns={columns}
      data={data}
      getRowId={(task) => task.id}
      defaultViewMode={view}
      labels={fa ? PERSIAN : undefined}
      columnMenu
    >
      <DataTable.Toolbar>
        <DataTable.ViewModeToggle modes={["table", "cards", "list", "board"]} />
        <DataTable.SearchField placeholder={words.search} aria-label={words.search} />
      </DataTable.Toolbar>
      <DataTableDndProvider<Task> onRowReorder={(move) => setData(move.data)}>
        <DataTable.Views
          groupBy="stage"
          lanes={STAGES.map((stage) => ({
            value: stage,
            label: words.stages[stage],
            color: STAGE_COLOR[stage],
          }))}
          emptyMessage={words.empty}
          table={
            <>
              <DataTable.ScrollArea>
                <DataTable.Table>
                  <DataTable.Header />
                  <DataTable.Body emptyMessage={words.empty} />
                </DataTable.Table>
              </DataTable.ScrollArea>
              <DataTable.ColumnGuide />
            </>
          }
        />
      </DataTableDndProvider>
      <DataTable.BulkActions.Root />
    </DataTable.Root>
  );
}
