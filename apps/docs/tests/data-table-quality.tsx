import { StrictMode, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  DataTable,
  DateCell,
  useDataTableContext,
  useDataTablePreferences,
} from '@virtari-packages/react-data-table';
import type {
  DataTablePreferenceState,
  DataTableServerRequestState,
  FilterGroup,
} from '@virtari-packages/react-data-table';
import {
  DataTableDndProvider,
  DataTableDraggableHeaderCell,
  rowDragColumn,
} from '@virtari-packages/react-data-table/dnd';
import { Pagination } from '@virtari-packages/react-pagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@virtari-packages/react-table';
import '@virtari-packages/core';
import '@virtari-packages/tokens';
import '@virtari-packages/react-data-table/styles';
import '@virtari-packages/react-pagination/styles';
import '@virtari-packages/react-table/styles';

interface Item { id: string; name: string; team: string; score: number }
const makeItems = (count: number): Item[] => Array.from({ length: count }, (_, i) => ({
  id: `item-${i}`, name: `Name ${String(i).padStart(3, '0')}`, team: i % 2 ? 'Red' : 'Blue', score: count - i,
}));
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const settle = async () => { await wait(60); await new Promise(requestAnimationFrame); };

type TableInstance = ReturnType<typeof useDataTableContext>['table'];
const tables: Record<string, TableInstance> = {};
function Capture({ name }: { name: string }) { tables[name] = useDataTableContext().table; return null; }

let mounts = 0;
function MountProbe() { useEffect(() => { mounts++; }, []); return <span>probe</span>; }

const setters: Record<string, (value: never) => void> = {};

const baseColumns = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'team', header: () => <em>Team header</em> },
  { accessorKey: 'score', header: 'Score' },
];

function Grid({ children, pagination = true }: { children?: ReactNode; pagination?: boolean }) {
  return <>
    <DataTable.ScrollArea><DataTable.Table><DataTable.Header /><DataTable.Body /></DataTable.Table></DataTable.ScrollArea>
    {pagination && <DataTable.Pagination />}
    {children}
  </>;
}

function ClientCase() {
  const [data, setData] = useState(() => makeItems(35));
  const [extra, setExtra] = useState(false);
  setters.clientData = setData as never; setters.extra = setExtra as never;
  const columns = useMemo(() => [
    ...baseColumns,
    { id: 'Full label', header: 'Full label', accessorFn: (row: Item) => row.name },
    { id: 'probe', header: 'Probe', cell: () => <MountProbe /> },
    ...(extra ? [{ id: 'added', header: 'Added', size: 222, cell: () => 'x' }] : []),
  ], [extra]);
  return <div id="client"><DataTable.Root columns={columns} data={data} getRowId={(row: Item) => row.id}>
    <DataTable.Toolbar aria-label="Client tools"><DataTable.GlobalFilter /></DataTable.Toolbar>
    <Grid /><Capture name="client" />
  </DataTable.Root></div>;
}

function GroupCase() {
  const [data] = useState(() => makeItems(40));
  return <div id="group"><DataTable.Root columns={baseColumns} data={data} defaultGrouping={['team']}><Grid /></DataTable.Root></div>;
}

const requests: DataTableServerRequestState[] = [];
function ServerCase() {
  const [data, setData] = useState<Item[]>([]);
  const [count, setCount] = useState(0);
  const [selection, setSelection] = useState({});
  return <div id="server"><DataTable.Root columns={baseColumns} data={data} mode="server" rowCount={count}
    getRowId={(row: Item) => row.id} rowSelection={selection} onRowSelectionChange={setSelection}
    onDataRequest={state => {
      requests.push(state);
      const rows = makeItems(state.globalFilter ? 4 : 50);
      const start = state.pagination.pageIndex * state.pagination.pageSize;
      setData(rows.slice(start, start + state.pagination.pageSize)); setCount(rows.length);
    }}><Grid /><Capture name="server" />
    <DataTable.BulkActions.Root />
  </DataTable.Root></div>;
}

function KeyboardCase() {
  const [data, setData] = useState(() => makeItems(24));
  const columns = useMemo(() => [
    ...baseColumns,
    { id: 'edit', header: 'Edit', cell: () => <input aria-label="Inline" defaultValue="abc" /> },
  ], []);
  return <div id="keyboard" dir="rtl"><DataTable.Root columns={columns} data={data} interactionMode="grid"
    onCellEdit={(row, columnId, value) => setData(rows => rows.map(item => item.id === (row.original as Item).id ? { ...item, [columnId]: value } : item))}>
    <DataTable.ViewModeToggle />
    <DataTable.Views list={<div>list</div>} table={
      <DataTable.ScrollArea><DataTable.Table><DataTable.Header /><DataTable.Body>{rows => rows.map(row =>
        <DataTable.Row key={row.id} row={row}>{cells => cells.map(cell => cell.column.id === 'name'
          ? <DataTable.EditableCell key={cell.id} cell={cell} />
          : <DataTable.Cell key={cell.id} cell={cell} />)}</DataTable.Row>)}</DataTable.Body></DataTable.Table></DataTable.ScrollArea>} />
    <DataTable.Pagination />
  </DataTable.Root></div>;
}

function VirtualCase() {
  const [data] = useState(() => makeItems(500));
  return <div id="virtual" style={{ blockSize: 240 }}><DataTable.Root columns={baseColumns} data={data} virtualization={{ estimateRowSize: 40 }} style={{ blockSize: '100%' }}><Grid pagination={false} /></DataTable.Root></div>;
}

let chipOpened = 0; let chipRemoved = 0;
const externalGroups: FilterGroup[] = [{ id: 'g', operator: 'AND', conditions: [{ id: 'c', fieldId: 'name', fieldLabel: 'Name', comparison: 'contains', value: 'x' }] }];
let applied: FilterGroup[] = [];
function FilterCase() {
  const [data] = useState(() => makeItems(4));
  const [open, setOpen] = useState(false);
  setters.drawer = setOpen as never;
  return <div id="filters"><DataTable.Root columns={baseColumns} data={data}>
    <DataTable.FilterBar filters={[{ id: 'role', label: 'Role' }]} onFilterClick={() => { chipOpened++; }} onRemoveFilter={() => { chipRemoved++; }} />
    <DataTable.FilterDrawer open={open} onOpenChange={setOpen} filterGroups={externalGroups} onApplyFilters={groups => { applied = groups; }}
      availableFilters={[{ id: 'active', label: 'Active', type: 'boolean' }]} />
  </DataTable.Root></div>;
}

const stored: { value: DataTablePreferenceState; saves: DataTablePreferenceState[]; loads: number } = { value: { sorting: [{ id: 'name', desc: true }] }, saves: [], loads: 0 };
let prefs: ReturnType<typeof useDataTablePreferences>;
function PreferenceCase() {
  const [data] = useState(() => makeItems(4));
  prefs = useDataTablePreferences({
    debounceMs: 20,
    onValueChange: () => {},
    adapter: { load: async () => { stored.loads++; await wait(200); return stored.value; }, save: value => { stored.saves.push(value); } },
  });
  return <div id="prefs"><DataTable.Root columns={baseColumns} data={data} {...prefs.statePairs}><Grid pagination={false} /><Capture name="prefs" /></DataTable.Root></div>;
}

function DndCase() {
  const [data] = useState(() => makeItems(4));
  return <div id="dnd"><DataTable.Root columns={baseColumns} data={data}><DataTableDndProvider>
    <DataTable.ScrollArea><DataTable.Table><DataTable.Header>{groups => groups.map(group =>
      <DataTable.HeaderGroup key={group.id} headerGroup={group}>{headers => headers.map(header => <DataTableDraggableHeaderCell key={header.id} header={header} />)}</DataTable.HeaderGroup>)}</DataTable.Header><DataTable.Body /></DataTable.Table></DataTable.ScrollArea>
  </DataTableDndProvider></DataTable.Root></div>;
}

const nameRenders: Record<string, number> = {};
const viewColumns = [
  rowDragColumn<Item>(),
  { id: 'select', header: () => <DataTable.SelectAllCheckbox />, cell: ({ row }: { row: never }) => <DataTable.RowSelectCheckbox row={row} />, enableSorting: false },
  { accessorKey: 'name', header: 'Name', meta: { card: 'title' }, cell: ({ row, getValue }: { row: { id: string }; getValue: () => unknown }) => {
    nameRenders[row.id] = (nameRenders[row.id] ?? 0) + 1;
    return String(getValue());
  } },
  { accessorKey: 'team', header: 'Team', meta: { card: 'badge' } },
  { accessorKey: 'score', header: 'Score' },
  { id: 'secret', header: 'Secret', cell: () => 'secret', meta: { card: 'hidden' } },
];
const rowMoves: string[] = [];
function ViewsCase() {
  const [data, setData] = useState(() => makeItems(6));
  return <div id="views"><DataTable.Root columns={viewColumns as never} data={data} getRowId={(row: Item) => row.id} columnMenu defaultViewMode="table">
    <DataTableDndProvider onRowReorder={move => { rowMoves.push(String(move.lane?.to ?? '')); setData(move.data as Item[]); }}>
      <DataTable.ViewModeToggle modes={['table', 'cards', 'list', 'board']} />
      <DataTable.Views table={<Grid pagination={false} />} cards={<DataTable.Cards />} list={<DataTable.List />} board={<DataTable.Board groupBy="team" />} />
      <Capture name="views" />
    </DataTableDndProvider>
  </DataTable.Root></div>;
}

const pages: number[] = []; let headClicks = 0;
function App() {
  const [report, setReport] = useState('Running');
  useEffect(() => { let alive = true; (async () => {
    await document.fonts.ready; await wait(500);
    const checks: string[] = [];
    const check = (label: string, pass: boolean, detail?: unknown) => checks.push(`${pass ? 'PASS' : 'FAIL'} ${label}${pass ? '' : ` (${String(detail ?? '')})`}`);
    const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
    const one = (selector: string) => document.querySelector<HTMLElement>(selector)!;
    const names = (id: string) => all(`#${id} .vds-data-table-body .vds-data-table-cell[data-column-id="name"]`).map(cell => cell.textContent);
    const active = (id: string) => one(`#${id} [aria-current="page"]`)?.textContent;
    const key = (target: Element, name: string) => target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    const type = (input: HTMLInputElement, text: string) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, text);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const button = (scope: string, text: string) => all(`${scope} button`).find(node => (node.getAttribute('aria-label') ?? node.textContent)!.trim() === text || node.textContent!.trim() === text)!;

    // Paging
    button('#client', 'Page 3').click(); await settle();
    (setters.clientData as unknown as (update: (rows: Item[]) => Item[]) => void)(rows => rows.map((row, i) => i === 20 ? { ...row, name: 'Edited' } : row)); await settle();
    check('editing a row keeps the current page', active('client') === '3' && names('client')[0] === 'Edited', `${active('client')} ${names('client')[0]}`);
    const paged = one('#client .vds-data-table-body .vds-data-table-row');
    check('aria-rowindex counts earlier pages', paged.getAttribute('aria-rowindex') === '22' && one('#client table[aria-rowcount]')?.getAttribute('aria-rowcount') === '36', paged.getAttribute('aria-rowindex'));
    (setters.clientData as unknown as (rows: Item[]) => void)(makeItems(12)); await settle();
    check('shrinking the data moves to the last page that exists', active('client') === '2' && names('client').length === 2, `${active('client')} ${names('client').length}`);
    type(one('#client input[type="search"]') as HTMLInputElement, 'Name 00'); await wait(300);
    check('filtering returns to the first page', active('client') === '1' && names('client').length === 10, `${active('client')} ${names('client').length}`);
    tables.client.setGlobalFilter(''); await settle(); await wait(250);
    check('external reset clears the search input', (one('#client input[type="search"]') as HTMLInputElement).value === '' && tables.client.getState().globalFilter === '');
    check('collapsed groups page by the rows they render', all('#group .vds-pagination-page-button').length === 1, all('#group .vds-pagination-page-button').length);

    // Selection and sorting
    tables.client.getRowModel().rows.slice(0, 3).forEach(row => row.toggleSelected(true)); await settle();
    check('several row updates in one event all apply', Object.keys(tables.client.getState().rowSelection).length === 3, JSON.stringify(tables.client.getState().rowSelection));
    tables.client.setSorting([{ id: 'name', desc: true }]); await settle();
    check('aria-rowindex follows the sorted order', all('#client .vds-data-table-body .vds-data-table-row').every((row, i) => row.getAttribute('aria-rowindex') === String(i + 2)));
    const trigger = one('#client .vds-data-table-sort-trigger');
    check('sort control is named by its column', !trigger.getAttribute('aria-label') && trigger.textContent === 'Name', trigger.getAttribute('aria-label'));
    check('body table exposes its column names', all('#client table[aria-rowcount] th').map(th => th.textContent).slice(0, 3).join() === 'Name,team,Score' && one('#client table[aria-rowcount] th').getAttribute('aria-sort') === 'descending');
    check('repeated column names take no space', one('#client table[aria-rowcount]')?.querySelector('thead')?.getBoundingClientRect().height === 0, one('#client table[aria-rowcount]')?.querySelector('thead')?.getBoundingClientRect().height);

    // Column sizing
    const handle = one('#client .vds-data-table-resize-handle');
    check('no artificial maximum is announced', handle.getAttribute('aria-valuemax') === null, handle.getAttribute('aria-valuemax'));
    key(handle, 'End'); await settle();
    check('End does not expand an unbounded column', tables.client.getColumn('name')!.getSize() < 1000, tables.client.getColumn('name')!.getSize());
    check('render-function headers are not printed as source', all('#client .vds-data-table-resize-handle').every(node => !/=>|function|jsx/.test(node.getAttribute('aria-label')!)));
    const before = mounts;
    const mouse = (target: EventTarget, name: string, x: number) => target.dispatchEvent(new MouseEvent(name, { bubbles: true, cancelable: true, clientX: x, button: 0 }));
    mouse(handle, 'mousedown', 100); mouse(document, 'mousemove', 130); await settle(); mouse(document, 'mousemove', 140); await settle(); mouse(document, 'mouseup', 140); await settle();
    check('resizing never remounts cell content', mounts === before, `${before} -> ${mounts}`);
    check('drag widened the column', tables.client.getColumn('name')!.getSize() === 190, tables.client.getColumn('name')!.getSize());
    (setters.extra as unknown as (value: boolean) => void)(true); await settle();
    const table = one('#client .vds-data-table-scroll-area table');
    check('a column added later receives its width', table.style.getPropertyValue('--col-added') === '222px', table.style.getPropertyValue('--col-added'));
    const spaced = one('#client .vds-data-table-scroll-area col[data-column-id="Full label"]');
    check('column ids with spaces keep a valid width', getComputedStyle(spaced).width === '150px' || parseFloat(getComputedStyle(spaced).width) > 100, `${spaced.getAttribute('style')} ${getComputedStyle(spaced).width}`);
    const rtlHandle = one('#keyboard .vds-data-table-resize-handle');
    const nameWidth = () => parseFloat(one('#keyboard .vds-data-table-scroll-area table').style.getPropertyValue('--col-name'));
    mouse(rtlHandle, 'mousedown', 200); mouse(document, 'mousemove', 160); await settle(); mouse(document, 'mouseup', 160); await settle();
    check('RTL drag toward the inline end widens the column', nameWidth() === 190, nameWidth());

    // Server mode
    const quiet = requests.length; await wait(700);
    check('inline request handler does not loop', requests.length === quiet, `${quiet} -> ${requests.length}`);
    tables.server.getRowModel().rows[0].toggleSelected(true); await settle();
    button('#server', 'Page 3').click(); await wait(350);
    check('row ids keep server selection on its own page', !tables.server.getRowModel().rows[0]?.getIsSelected());
    tables.server.setGlobalFilter('x'); await wait(500);
    check('server filtering requests the first page', requests.at(-1)?.pagination.pageIndex === 0 && names('server').length === 4, `${requests.at(-1)?.pagination.pageIndex} ${names('server').length}`);

    // Grid keyboard
    const cell = (row: number, column: string) => all('#keyboard .vds-data-table-body .vds-data-table-row')[row].querySelector<HTMLElement>(`[data-column-id="${column}"]`)!;
    button('#keyboard', 'Page 2').click(); await settle();
    check('every page has one grid tab stop', all('#keyboard .vds-data-table-body [role="gridcell"][tabindex="0"]').length === 1, all('#keyboard .vds-data-table-body [role="gridcell"][tabindex="0"]').length);
    cell(0, 'name').focus(); key(cell(0, 'name'), 'ArrowLeft');
    check('left arrow moves to the visually left cell in RTL', document.activeElement === cell(0, 'team'), (document.activeElement as HTMLElement).dataset.columnId);
    const inline = cell(0, 'edit').querySelector('input')!; inline.focus(); key(inline, 'ArrowRight'); key(inline, 'Home');
    check('inputs keep their own arrow keys', document.activeElement === inline);
    all('#keyboard [role="tab"]')[2].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })); await settle();
    const left = !one('#keyboard table');
    all('#keyboard [role="tab"]')[0].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })); await settle();
    cell(0, 'team').focus(); key(cell(0, 'team'), 'ArrowDown');
    check('grid keys survive a view change', left && document.activeElement === cell(1, 'team'), left);
    cell(1, 'name').focus(); key(cell(1, 'name'), 'Enter'); await settle();
    const editor = one('#keyboard .vds-data-table-cell-editor') as HTMLInputElement;
    check('Enter opens a cell editor', Boolean(editor));
    if (editor) {
      const original = editor.value; type(editor, 'Changed'); await settle(); key(editor, 'Enter'); await settle();
      check('saving keeps the page and returns focus to the cell', cell(1, 'name').textContent === 'Changed' && active('keyboard') === '2' && document.activeElement === cell(1, 'name'), original);
    }

    // Virtual rows
    const rows = all('#virtual .vds-data-table-body .vds-data-table-row');
    check('virtual body covers every row', one('#virtual .vds-data-table-scroll-area').scrollHeight > 5000 && rows.length < 60, `${one('#virtual .vds-data-table-scroll-area').scrollHeight} ${rows.length}`);

    // Filters
    const remove = one('#filters .vds-chip-remove');
    const notCancelled = key(remove, 'Enter'); await settle();
    check('Enter on a chip remove button does not open the filter', notCancelled && chipOpened === 0);
    remove.click(); check('chip remove still works', chipRemoved === 1 && chipOpened === 0);
    const drawerOpener = one('#filters button'); drawerOpener.focus();
    (setters.drawer as unknown as (open: boolean) => void)(true); await wait(500);
    one('.vds-data-table-filter-drawer-field').click(); await settle();
    check('filter fields are labelled', all('.vds-data-table-filter-config [role="combobox"]').length > 0 && all('.vds-data-table-filter-config [role="combobox"]').every(node => Boolean(node.getAttribute('aria-label') || node.getAttribute('aria-labelledby') || (node as HTMLButtonElement).labels?.length)));
    button('.vds-data-table-filter-config', 'Add filter').click(); await settle();
    check('drawer edits do not change the caller state', externalGroups[0].conditions.length === 1, externalGroups[0].conditions.length);
    button('.vds-data-table-filter-drawer-footer', 'Apply').click(); await wait(500);
    await wait(500); check('filter drawer opened by state returns focus on close', document.activeElement === drawerOpener, document.activeElement?.outerHTML.slice(0, 80));
    check('one condition is added with the value shown', applied[0]?.conditions.length === 2 && applied[0].conditions[1].value === true, JSON.stringify(applied[0]?.conditions));

    // Preferences
    await wait(100);
    check('stored preferences load once and are not overwritten by defaults', tables.prefs.getState().sorting[0]?.id === 'name' && stored.saves.every(value => value.sorting?.[0]?.id === 'name'), JSON.stringify(stored.saves[0]));
    prefs.statePairs.onGlobalFilterChange('q'); prefs.statePairs.onPaginationChange({ pageIndex: 0, pageSize: 25 }); await settle();
    check('preference changes in one event are merged', prefs.preferences.globalFilter === 'q' && prefs.preferences.pagination?.pageSize === 25, JSON.stringify(prefs.preferences));
    prefs.resetPreferences(); await settle();
    check('reset returns the table to its defaults', tables.prefs.getState().sorting.length === 0 && tables.prefs.getState().globalFilter === '', JSON.stringify(tables.prefs.getState().sorting));

    // Views, moving and range selection
    const order = () => all('#views [data-row-id]').map(node => node.dataset.rowId!.replace('item-', '')).join('');
    const alt = (target: Element, name: string) => target.dispatchEvent(new KeyboardEvent('keydown', { key: name, altKey: true, bubbles: true, cancelable: true }));
    const show = async (index: number) => { all('#views [role="tab"]')[index].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })); await settle(); };
    const grip = (row: number) => all('#views [data-row-id] [data-drag-handle]')[row];
    check('Alt and an arrow move a row', alt(grip(0), 'ArrowDown') === false, 'not handled'); await wait(200);
    check('the moved row lands one place further', order() === '102345', order());
    const boxes = () => all('#views [data-row-id] [role="checkbox"]');
    const renders = { ...nameRenders };
    boxes()[0].click(); await settle();
    const again = Object.keys(nameRenders).filter(id => nameRenders[id] !== renders[id]);
    check('selecting one row renders only that row', again.length <= 1, again.join());
    boxes()[3].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true })); await settle();
    check('Shift-click selects the rows between', Object.keys(tables.views.getState().rowSelection).length === 4, Object.keys(tables.views.getState().rowSelection).join());
    tables.views.resetRowSelection(true); await settle();
    const teamHead = one('#views .vds-data-table-header-cell[data-column-id="team"]');
    alt(teamHead.querySelector('.vds-data-table-sort-trigger') ?? teamHead, 'ArrowLeft'); await wait(200);
    const columnIds = () => tables.views.getVisibleLeafColumns().map(column => column.id).join();
    check('Alt and an arrow move a column', columnIds().includes('team,name'), columnIds());
    await show(1);
    check('cards take the order of the table', order() === '102345', order());
    check('a card names its fields and leaves hidden columns out', all('#views .vds-data-table-card')[0]?.querySelector('dt')?.textContent === 'Score' && !one('#views').textContent!.includes('secret'), all('#views .vds-data-table-card')[0]?.textContent);
    await show(2);
    check('the list has one item for each row', all('#views [role="listitem"]').length === 6, all('#views [role="listitem"]').length);
    await show(3);
    const lanes = () => all('#views [data-lane]').map(lane => lane.querySelectorAll('[data-row-id]').length).join();
    check('the board has one lane for each value', lanes() === '3,3', lanes());
    grip(0).focus(); alt(grip(0), 'ArrowRight'); await wait(200);
    check('a card moves to the next lane', lanes() === '2,4' && rowMoves.at(-1) !== '', `${lanes()} ${rowMoves.join('|')}`);
    check('focus follows the card to its lane', (document.activeElement as HTMLElement).matches('[data-drag-handle]') && document.activeElement!.closest('[data-lane]') === all('#views [data-lane]')[1], document.activeElement?.outerHTML.slice(0, 80));
    check('moving is announced', all('#views [role="status"]').some(node => node.textContent!.trim() !== ''));

    // Draggable headers, dates, pagination, simple table
    check('draggable headers stay column headers', all('#dnd .vds-data-table-sticky-header-table th').every(node => node.getAttribute('role') === 'columnheader' && node.tabIndex === 0), one('#dnd th')?.getAttribute('role'));
    check('date-only values keep their calendar day', one('#date time').textContent === new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(2026, 0, 15)) && one('#date time').getAttribute('datetime') === '2026-01-15', one('#date time').textContent);
    button('#stranded', 'Page 1').click();
    check('a page past the end can be left', pages.at(-1) === 0, pages.join());
    check('page size outside the options is shown', one('#stranded [role="combobox"]').textContent!.includes('20'), one('#stranded [role="combobox"]').textContent);
    key(one('#simple th button'), 'Enter');
    check('nested header control keeps its Enter key', headClicks === 0, headClicks);
    key(one('#simple th'), 'Enter'); check('sortable header reacts to Enter', headClicks === 1, headClicks);
    check('tableProps className keeps the base class', one('#simple table').className === 'vds-table__element custom', one('#simple table').className);

    if (alive) setReport(`${checks.filter(item => item.startsWith('PASS')).length}/${checks.length} checks passed\n${checks.join('\n')}`);
  })().catch(error => { if (alive) setReport(`FAIL fixture crashed: ${error.stack}`); }); return () => { alive = false; }; }, []);
  return <main style={{ padding: 24, display: 'grid', gap: 24, color: 'var(--vds-color-text)', background: 'var(--vds-color-surface)' }}>
    <h1>Data table package-only checks</h1>
    <pre id="results" style={{ whiteSpace: 'pre-wrap' }}>{report}</pre>
    <StrictMode>
      <ClientCase /><GroupCase /><ServerCase /><KeyboardCase /><VirtualCase /><FilterCase /><PreferenceCase /><DndCase /><ViewsCase />
      <div id="date"><DateCell value="2026-01-15" locale="en-US" /></div>
      <div id="stranded"><Pagination.Default page={4} pageSize={20} total={8} onPageChange={page => pages.push(page)} onPageSizeChange={() => {}} /></div>
      <div id="simple"><Table tableProps={{ className: 'custom' }}><TableHeader><TableRow><TableHead sortable onClick={() => { headClicks++; }}>Name <button type="button">Filter</button></TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>One</TableCell></TableRow></TableBody></Table></div>
    </StrictMode>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);
