import { act, fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { DataTable, EditableCell, selectColumn, type ColumnDef, type DataTableRootProps } from "../src";

interface Person { id: string; name: string; age: number | null; role: string }
const people: Person[] = [
  { id: "a", name: "Grace", age: 40, role: "Admin" },
  { id: "b", name: "Ada", age: 36, role: "Editor" },
  { id: "c", name: "Linus", age: null, role: "Editor" },
];
const columns: ColumnDef<Person>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "age", header: "Age", numeric: true },
  { accessorKey: "role", header: "Role" },
];
const base = { data: people, columns, getRowId: (person: Person) => person.id };
const Test = (props: Partial<DataTableRootProps<Person>>) => <DataTable.Root {...({ ...base, ...props } as DataTableRootProps<Person>)} />;

const order = () => screen.getAllByLabelText(/^Name, /).map((cell) => cell.props.accessibilityLabel.slice(6));

test("a heading sorts up, down and back, with empty values last both ways", async () => {
  await render(<Test />);
  await fireEvent.press(screen.getByRole("button", { name: "Age" }));
  expect(order()).toEqual(["Grace", "Ada", "Linus"]);
  await fireEvent.press(screen.getByRole("button", { name: "Age" }));
  expect(order()).toEqual(["Ada", "Grace", "Linus"]);
  expect(screen.getByRole("button", { name: "Age" }).props.accessibilityValue).toEqual({ text: "sorted ascending" });
  await fireEvent.press(screen.getByRole("button", { name: "Age" }));
  expect(order()).toEqual(["Grace", "Ada", "Linus"]);
});

test("search filters, and an empty result offers to clear it", async () => {
  await render(<Test><DataTable.SearchField debounceMs={0} /><DataTable.Table /></Test>);
  await fireEvent.changeText(screen.getByLabelText("Search"), "zzz");
  await waitFor(() => screen.getByText("Nothing matches"));
  await fireEvent.press(screen.getByRole("button", { name: "Clear filters" }));
  expect(order()).toHaveLength(3);
  expect(screen.getByLabelText("Search").props.value).toBe("");
});

test("a select filter matches the whole value", async () => {
  await render(<Test defaultColumnFilters={[{ id: "role", value: ["Editor"] }]} />);
  expect(order()).toEqual(["Ada", "Linus"]);
});

test("selection follows the row id through sorting, and select all is mixed in between", async () => {
  const onChange = jest.fn();
  await render(<Test columns={[selectColumn<Person>(), ...columns]} onRowSelectionChange={onChange} />);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Select Ada" }));
  expect(onChange).toHaveBeenLastCalledWith({ b: true });
  expect(screen.getByRole("checkbox", { name: "Select all rows" }).props.accessibilityState.checked).toBe("mixed");
  await fireEvent.press(screen.getByRole("button", { name: "Name" }));
  expect(screen.getByRole("checkbox", { name: "Select Ada", checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("checkbox", { name: "Select all rows" }));
  expect(onChange).toHaveBeenLastCalledWith({ a: true, b: true, c: true });
});

test("pages move, and a page that no longer exists falls back to the last", async () => {
  const view = (data: Person[]) => <Test data={data} defaultPagination={{ pageIndex: 0, pageSize: 2 }}><DataTable.Table /><DataTable.Pagination /></Test>;
  const { rerender } = await render(view(people));
  expect(screen.getByRole("button", { name: "Previous page", disabled: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Next page" }));
  expect(order()).toEqual(["Linus"]);
  await rerender(view(people.slice(0, 2)));
  expect(order()).toEqual(["Grace", "Ada"]);
});

test("the end of a virtualized list asks once, and again after a failure", async () => {
  const onEndReached = jest.fn(() => Promise.reject(new Error("offline")));
  await render(<Test virtualization={{}} hasMore onEndReached={onEndReached} />);
  await fireEvent.press(screen.getByRole("button", { name: "Load more" }));
  expect(onEndReached).toHaveBeenCalledTimes(1);
  onEndReached.mockImplementation(() => new Promise(() => {}) as never);
  await fireEvent.press(screen.getByRole("button", { name: "Load more" }));
  await fireEvent.press(screen.getByRole("button", { name: "Load more" }));
  expect(onEndReached).toHaveBeenCalledTimes(2);
});

const editable: ColumnDef<Person>[] = [columns[0]!, { ...columns[1]!, interactive: true, cell: ({ cell }) => <EditableCell cell={cell} mode="number" /> }];

test("a cell saves once for return and blur, and stays open when saving fails", async () => {
  const onCellEdit = jest.fn(() => Promise.reject(new Error("offline")));
  await render(<Test columns={editable} onCellEdit={onCellEdit} />);
  await fireEvent.press(screen.getByRole("button", { name: "Age, Ada, 36" }));
  await fireEvent.changeText(screen.getByLabelText("Age, Ada"), "۴۱");
  await act(async () => {
    screen.getByLabelText("Age, Ada").props.onSubmitEditing();
    screen.getByLabelText("Age, Ada").props.onBlur({});
  });
  expect(onCellEdit).toHaveBeenCalledTimes(1);
  expect(onCellEdit).toHaveBeenCalledWith(expect.objectContaining({ id: "b" }), "age", 41);
  expect(screen.getByLabelText("Age, Ada").props.value).toBe("۴۱");
  expect(screen.getByText(/Not saved/)).toBeTruthy();
});

test("swipe actions and opening are reachable without a gesture", async () => {
  const onPress = jest.fn(), onRowPress = jest.fn();
  await render(<Test onRowPress={onRowPress} swipeActions={() => ({ end: [{ id: "archive", label: "Archive", onPress }] })} />);
  const cell = screen.getByRole("button", { name: "Ada" });
  await fireEvent(cell, "accessibilityAction", { nativeEvent: { actionName: "archive" } });
  await fireEvent(cell, "accessibilityAction", { nativeEvent: { actionName: "activate" } });
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(onRowPress.mock.calls[0][0].id).toBe("b");
});

test("the resize handle works as an adjustable control and respects the smallest size", async () => {
  const onColumnSizingChange = jest.fn();
  await render(<Test columns={[{ ...columns[0]!, size: 100, minSize: 90 }]} onColumnSizingChange={onColumnSizingChange} />);
  await fireEvent(screen.getByLabelText("Width of Name"), "accessibilityAction", { nativeEvent: { actionName: "decrement" } });
  expect(onColumnSizingChange).toHaveBeenLastCalledWith({ name: 90 });
});

test("a narrow screen gets cards with labelled values, and hidden columns stay out", async () => {
  await render(<Test viewMode="list" columnVisibility={{ age: false }} />);
  expect(screen.getAllByLabelText(/^Role, /)).toHaveLength(3);
  expect(screen.queryByLabelText(/^Age, /)).toBeNull();
});

test("server mode leaves the rows alone and reports what to fetch", async () => {
  jest.useFakeTimers();
  const onDataRequest = jest.fn();
  await render(<Test mode="server" rowCount={30} defaultSorting={[{ id: "name", desc: false }]} onDataRequest={onDataRequest}><DataTable.Table /><DataTable.Pagination /></Test>);
  expect(order()).toEqual(["Grace", "Ada", "Linus"]);
  await fireEvent.press(screen.getByRole("button", { name: "Next page" }));
  await act(async () => { jest.advanceTimersByTime(200); });
  expect(onDataRequest).toHaveBeenCalledTimes(1);
  expect(onDataRequest.mock.calls[0][0]).toMatchObject({ pagination: { pageIndex: 1, pageSize: 10 }, sorting: [{ id: "name", desc: false }] });
  jest.useRealTimers();
});
