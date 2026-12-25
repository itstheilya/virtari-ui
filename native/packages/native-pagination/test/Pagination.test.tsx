import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { StyleSheet } from "react-native";
import { createTheme } from "@virtari-packages/native-core";
import { glass } from "../../native-primitives/test/glassMode";
import { Pagination, computePageRange, type PaginationDefaultProps } from "../src";

function Example(props: Partial<PaginationDefaultProps>) {
  return <Pagination.Default page={0} pageSize={10} total={95} onPageChange={() => {}} {...props} />;
}

test("next, previous and a page number ask for the right page", async () => {
  const onPageChange = jest.fn();
  await render(<Example page={2} onPageChange={onPageChange} />);
  expect(screen.getByLabelText("Pagination").props.role).toBe("navigation");
  await fireEvent.press(screen.getByRole("button", { name: "Next page" }));
  expect(onPageChange).toHaveBeenLastCalledWith(3);
  await fireEvent.press(screen.getByRole("button", { name: "Previous page" }));
  expect(onPageChange).toHaveBeenLastCalledWith(1);
  await fireEvent.press(screen.getByRole("button", { name: "Page 10" }));
  expect(onPageChange).toHaveBeenLastCalledWith(9);
  expect(screen.getByRole("button", { name: "Page 3", selected: true })).toBeTruthy();
});

test("at the ends the buttons say they are unavailable and do nothing", async () => {
  const onPageChange = jest.fn();
  const view = await render(<Example page={0} onPageChange={onPageChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Previous page", disabled: true }));
  await view.rerender(<Example page={9} onPageChange={onPageChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Next page", disabled: true }));
  expect(onPageChange).not.toHaveBeenCalled();
});

test("the range is shown, and every word can be replaced", async () => {
  const view = await render(<Example page={1} />);
  expect(screen.getByText("11–20 of 95")).toBeTruthy();
  await view.rerender(
    <Example page={9} labels={{ navigation: "صفحه‌بندی", next: "بعدی", previous: "قبلی", page: (n) => `صفحه ${n}`, range: ({ start, end, total }) => `${start} تا ${end} از ${total}` }} />,
  );
  expect(screen.getByLabelText("صفحه‌بندی")).toBeTruthy();
  expect(screen.getByRole("button", { name: "قبلی" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "صفحه 10" })).toBeTruthy();
  expect(screen.getByText("91 تا 95 از 95")).toBeTruthy();
});

test("rows per page is a radio group that reports the new size", async () => {
  const onPageSizeChange = jest.fn();
  await render(<Example onPageSizeChange={onPageSizeChange} pageSizeOptions={[10, 25, 50]} />);
  expect(screen.getByRole("radio", { name: "10", checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("radio", { name: "25" }));
  expect(onPageSizeChange).toHaveBeenCalledWith(25);
});

test("the page window keeps its size and marks what it leaves out", () => {
  expect(computePageRange(0, 5, 3)).toEqual([0, 1, 2, 3, 4]);
  expect(computePageRange(0, 20, 3)).toEqual([0, 1, 2, 3, "ellipsis-r", 19]);
  expect(computePageRange(10, 20, 3)).toEqual([0, "ellipsis-l", 9, 10, 11, "ellipsis-r", 19]);
  expect(computePageRange(19, 20, 3)).toEqual([0, "ellipsis-l", 16, 17, 18, 19]);
  expect(computePageRange(0, 0, 3)).toEqual([]);
});

test("it shows more page numbers when its own width has room, and a set count is kept", async () => {
  const names = () => screen.getAllByRole("button", { name: /^Page / }).map((node) => node.props.accessibilityLabel);
  const widen = (width: number) => fireEvent(screen.getByLabelText("Pagination"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width, height: 90 } } });
  const view = await render(<Example page={10} total={400} />);
  expect(names()).toEqual(["Page 1", "Page 10", "Page 11", "Page 12", "Page 40"]);
  await widen(320);
  expect(names()).toHaveLength(5);
  await widen(700);
  expect(names()).toEqual(["Page 1", "Page 8", "Page 9", "Page 10", "Page 11", "Page 12", "Page 13", "Page 14", "Page 40"]);
  await view.rerender(<Example page={10} total={400} siblingCount={3} />);
  expect(names()).toHaveLength(5);
});

test("in a glass mode the current page is written on the primary color", async () => {
  const { color } = createTheme();
  await render(<Example page={2} />, glass);
  const ink = (page: string) => StyleSheet.flatten(screen.getByText(page).props.style).color;
  expect(ink("3")).toBe(color.onPrimary);
  expect(ink("2")).toBe(color.text);
});
