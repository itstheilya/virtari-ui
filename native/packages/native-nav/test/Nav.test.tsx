import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { StyleSheet, Text } from "react-native";
import { createTheme } from "@virtari-packages/native-core";
import { glass } from "../../native-primitives/test/glassMode";
import { Nav, NavGroup, NavHostContext, NavItem, NavList, NavMega, NavMegaSection, NavSubmenu, isActivePath } from "../src";

const settings = (
  <NavItem label="Settings" icon={<Text>*</Text>} submenu={<NavSubmenu><NavList><NavItem href="/settings/team" label="Team" /></NavList></NavSubmenu>} />
);

test("marks the current page and hands the path of a pressed item to the router", async () => {
  const onNavigate = jest.fn();
  await render(<Nav accessibilityLabel="Main" currentPath="/inbox?tab=1" onNavigate={onNavigate}><NavList><NavItem href="/" label="Home" /><NavItem href="/inbox" label="Inbox" /></NavList></Nav>);
  expect(screen.getByRole("link", { name: "Inbox", selected: true })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Home", selected: true })).toBeNull();
  await fireEvent.press(screen.getByRole("link", { name: "Home" }));
  expect(onNavigate).toHaveBeenCalledWith("/");
});

test("a prefix match stops at a segment, and home never matches everything", () => {
  expect(isActivePath("/doc", "/documents", "startsWith")).toBe(false);
  expect(isActivePath("/doc", "/doc/a/", "startsWith")).toBe(true);
  expect(isActivePath("/", "/doc", "startsWith")).toBe(false);
  expect(isActivePath("/doc/", "/doc#top")).toBe(true);
});

test("a disabled item does not navigate", async () => {
  const onNavigate = jest.fn();
  await render(<Nav onNavigate={onNavigate}><NavItem href="/a" label="A" disabled /></Nav>);
  await fireEvent.press(screen.getByRole("link", { name: "A", disabled: true }));
  expect(onNavigate).not.toHaveBeenCalled();
});

test("an inline submenu unfolds in place and says so", async () => {
  await render(<Nav><NavList>{settings}</NavList></Nav>);
  expect(screen.queryByText("Team")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { expanded: false }));
  expect(screen.getByRole("button", { expanded: true })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Team" })).toBeTruthy();
});

test("a rail keeps names and badges for screen readers, and opens submenus as a popover that closes on a press", async () => {
  const onFollow = jest.fn();
  await render(
    <NavHostContext.Provider value={{ collapsed: true, onFollow }}>
      <Nav><NavGroup label="Work"><NavList><NavItem label="Inbox" badge={12} href="/inbox" />{settings}</NavList></NavGroup></Nav>
    </NavHostContext.Provider>,
  );
  expect(screen.getByRole("link", { name: "Inbox, 12" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Settings" }));
  const team = await screen.findByRole("link", { name: "Team", hidden: true });
  await fireEvent.press(team);
  expect(onFollow).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button", { name: "Settings", expanded: true, hidden: true })).toBeNull();
});

test("a mega panel opens from a horizontal bar", async () => {
  await render(
    <Nav orientation="horizontal"><NavList><NavItem label="Products" submenu={<NavMega columns={2}><NavMegaSection heading="Build"><NavItem href="/api" label="API" /></NavMegaSection></NavMega>} /></NavList></Nav>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Products" }));
  expect(await screen.findByText("Build", { hidden: true } as never)).toBeTruthy();
});

test("in a glass mode the block of the current page is filled with the primary color", async () => {
  const { color } = createTheme();
  const ink = () => StyleSheet.flatten(screen.getByText("Inbox").props.style).color;
  const list = <Nav currentPath="/inbox"><NavList><NavItem href="/inbox" label="Inbox" /></NavList></Nav>;
  const view = await render(list, glass);
  expect(StyleSheet.flatten(screen.getByRole("link").props.style).backgroundColor).toBe(color.primarySolid);
  expect(ink()).toBe(color.onPrimary);
  await view.unmount();
  await render(list);
  expect(ink()).toBe(color.onPrimaryContainer);
});
