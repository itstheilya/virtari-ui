import { Dimensions, Text } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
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

test("by itself it is a drawer on a phone, a rail on a medium window and a column on a wide one, and each keeps its state through a rotation", async () => {
  const before = Dimensions.get("window");
  const resize = (width: number, height: number) => act(async () => Dimensions.set({ window: { ...before, width, height } }));
  await resize(1180, 820);
  await render(<App />);
  expect(screen.getByRole("button", { name: "Fold", expanded: true })).toBeTruthy();
  await resize(820, 1180);
  expect(screen.getByRole("button", { name: "Fold", expanded: false })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Inbox" })).toBeTruthy();
  await resize(1180, 820);
  expect(screen.getByRole("button", { name: "Fold", expanded: true })).toBeTruthy();
  await resize(390, 844);
  expect(screen.queryByText("Inbox")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Menu", expanded: false }));
  await screen.findByRole("link", { name: "Inbox" });
  await resize(700, 390);
  expect(screen.getByRole("button", { name: "Fold", expanded: false })).toBeTruthy();
  await resize(390, 844);
  expect(await screen.findByRole("link", { name: "Inbox" })).toBeTruthy();
  expect(screen.queryByText("Page")).toBeNull();
  await resize(before.width, before.height);
});
