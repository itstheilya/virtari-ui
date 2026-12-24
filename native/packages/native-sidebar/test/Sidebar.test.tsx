import { Text } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Nav, NavItem } from "@virtari-packages/native-nav";
import { Sidebar, SidebarBody, SidebarHeader, SidebarProvider, SidebarTrigger, type SidebarProviderProps } from "../src";

const App = (props: Omit<SidebarProviderProps, "children">) => (
  <SidebarProvider {...props}>
    <Sidebar accessibilityLabel="Workspace">
      <SidebarHeader><SidebarTrigger accessibilityLabel="Fold" /></SidebarHeader>
      <SidebarBody><Nav><NavItem href="/inbox" label="Inbox" /></Nav></SidebarBody>
    </Sidebar>
    <SidebarTrigger accessibilityLabel="Menu" />
    <Text>Page</Text>
  </SidebarProvider>
);

test("on a phone the trigger opens a drawer, and following a link closes it", async () => {
  const onOpenChange = jest.fn();
  await render(<App presentation="drawer" onOpenChange={onOpenChange} />);
  expect(screen.queryByText("Inbox")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Menu", expanded: false }));
  expect(onOpenChange).toHaveBeenLastCalledWith(true);
  await fireEvent.press(await screen.findByRole("link", { name: "Inbox" }));
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test("the page is hidden from screen readers while the drawer is out", async () => {
  await render(<App presentation="drawer" defaultOpen />);
  await screen.findByRole("link", { name: "Inbox" });
  expect(screen.queryByText("Page")).toBeNull();
  expect(screen.getByRole("button", { name: "Fold", expanded: true })).toBeTruthy();
});

test("on a tablet the trigger folds the column into a rail that keeps its names", async () => {
  const onCollapsedChange = jest.fn();
  await render(<App presentation="docked" onCollapsedChange={onCollapsedChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Fold", expanded: true }));
  expect(onCollapsedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("button", { name: "Fold", expanded: false })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Inbox" })).toBeTruthy();
});

test("a column that may not collapse has a disabled trigger", async () => {
  await render(<App presentation="docked" collapsible={false} />);
  expect(screen.getByRole("button", { name: "Fold", disabled: true })).toBeTruthy();
});
