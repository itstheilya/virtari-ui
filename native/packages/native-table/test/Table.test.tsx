import { AccessibilityInfo, StyleSheet } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, type TableProps } from "../src";

const layout = (width: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height: 44 } } });

const People = ({ onPress, onSort, ...props }: TableProps & { onPress?: () => void; onSort?: () => void }) => (
  <Table {...props}>
    <TableCaption>Team</TableCaption>
    <TableHeader>
      <TableRow><TableHead testID="head-0" sticky="start">Name</TableHead><TableHead testID="head-1" sortable sortDirection="ascending" onSort={onSort}>Role</TableHead></TableRow>
    </TableHeader>
    <TableBody>
      <>
        <TableRow selected onPress={onPress}><TableCell testID="cell-0">Ada</TableCell><TableCell testID="cell-1">Engineer</TableCell></TableRow>
        <TableRow><TableCell>Grace</TableCell><TableCell>Admiral</TableCell></TableRow>
      </>
    </TableBody>
  </Table>
);

test("a value is spoken with its column, and a selected row says so once", async () => {
  await render(<People />);
  expect(screen.getByLabelText("Team")).toBeTruthy();
  expect(screen.getByLabelText("Selected, Name, Ada")).toBeTruthy();
  expect(screen.getByLabelText("Role, Engineer")).toBeTruthy();
  expect(screen.getByLabelText("Name, Grace")).toBeTruthy();
});

test("cells of one column share the width of the widest, and spare room is handed out", async () => {
  await render(<People />);
  const scroller = screen.getByLabelText("Team").parent!.parent!;
  await fireEvent(scroller, "layout", layout(400));
  await fireEvent(screen.getByTestId("head-0"), "layout", layout(80));
  await fireEvent(screen.getByTestId("cell-0"), "layout", layout(100));
  await fireEvent(screen.getByTestId("cell-1"), "layout", layout(100));
  await act(async () => {});
  const width = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style).minWidth;
  expect(width("head-0")).toBe(200);
  expect(width("cell-0")).toBe(200);
  expect(width("cell-1")).toBe(200);
});

test("a sortable head is a button that speaks its state and calls back", async () => {
  const onSort = jest.fn();
  await render(<People onSort={onSort} />);
  const button = screen.getByRole("button", { name: "Role" });
  expect(button.props.accessibilityValue).toEqual({ text: "sorted ascending" });
  await fireEvent.press(button);
  expect(onSort).toHaveBeenCalledTimes(1);
});

test("a pressable row is one selected button", async () => {
  const onPress = jest.fn();
  await render(<People onPress={onPress} />);
  await fireEvent.press(screen.getByRole("button", { selected: true }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("loading is announced and blocks touches", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  await render(<People loading loadingLabel="Fetching" />);
  expect(announce).toHaveBeenCalledWith("Fetching");
  expect(screen.getByLabelText("Team").props.pointerEvents).toBe("none");
});

test("columns are measured again when the table gets narrower, and do not keep the widths of the wide screen", async () => {
  await render(<People />);
  const scroller = screen.getByLabelText("Team").parent!.parent!;
  const width = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style).minWidth;
  const cells = async (size: number) => {
    for (const id of ["cell-0", "cell-1"]) await fireEvent(screen.getByTestId(id), "layout", layout(size));
    await act(async () => {});
  };
  await fireEvent(scroller, "layout", layout(1000));
  await cells(100);
  expect(width("cell-0")).toBe(500);
  // What a stretched cell reports is its share, not its content.
  await cells(500);
  await fireEvent(scroller, "layout", layout(320));
  expect(width("cell-0")).toBe(0);
  await cells(100);
  expect(width("cell-0")).toBe(160);
  expect(width("cell-1")).toBe(160);
});
