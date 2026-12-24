import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { TreeView, TreeViewItem, type TreeViewProps } from "../src";

const Files = (props: Omit<TreeViewProps, "children">) => (
  <TreeView {...props}>
    <TreeViewItem id="src" label="src">
      <TreeViewItem id="app" label="App.tsx" />
      <TreeViewItem id="lock" label="lock" disabled />
    </TreeViewItem>
    <TreeViewItem id="readme" label="README" />
  </TreeView>
);
const row = (name: string) => screen.getByRole("button", { name });

test("without selection a press on the row unfolds it", async () => {
  const onExpandedChange = jest.fn();
  await render(<Files onExpandedChange={onExpandedChange} />);
  expect(screen.queryByText("App.tsx")).toBeNull();
  await fireEvent.press(row("src"));
  expect(onExpandedChange).toHaveBeenCalledWith(["src"]);
  expect(row("App.tsx").props.accessibilityValue).toEqual({ text: "Level 2" });
  expect(screen.getByRole("button", { name: "src", expanded: true })).toBeTruthy();
});

test("a folder can be selected without unfolding, and unfolds through an action", async () => {
  const onSelectionChange = jest.fn(), onExpandedChange = jest.fn();
  await render(<Files selectionMode="single" onSelectionChange={onSelectionChange} onExpandedChange={onExpandedChange} />);
  await fireEvent.press(row("src"));
  expect(onSelectionChange).toHaveBeenCalledWith(["src"]);
  expect(onExpandedChange).not.toHaveBeenCalled();
  await fireEvent(row("src"), "accessibilityAction", { nativeEvent: { actionName: "expand" } });
  expect(onExpandedChange).toHaveBeenCalledWith(["src"]);
});

test("single replaces, multiple adds, disabled does neither", async () => {
  const single = jest.fn();
  const view = await render(<Files selectionMode="single" defaultSelectedIds={["readme"]} defaultExpandedIds={["src"]} onSelectionChange={single} />);
  await fireEvent.press(row("App.tsx"));
  expect(single).toHaveBeenLastCalledWith(["app"]);
  await fireEvent.press(row("lock"));
  expect(single).toHaveBeenCalledTimes(1);
  await view.unmount();
  const multiple = jest.fn();
  await render(<Files selectionMode="multiple" defaultSelectedIds={["readme"]} defaultExpandedIds={["src"]} onSelectionChange={multiple} />);
  await fireEvent.press(row("App.tsx"));
  expect(multiple).toHaveBeenLastCalledWith(["readme", "app"]);
});
