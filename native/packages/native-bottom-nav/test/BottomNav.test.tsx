import { Dimensions, StyleSheet, Text } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { BottomNav, BottomNavFab, BottomNavItem, type BottomNavProps } from "../src";

const glyph = <Text>*</Text>;

function Example({ onGo, ...props }: BottomNavProps & { onGo?: (path: string) => void }) {
  return (
    <BottomNav currentPath="/home" {...props}>
      <BottomNavItem href="/home" icon={glyph} label="Home" onPress={() => onGo?.("/home")} />
      <BottomNavItem href="/inbox" icon={glyph} label="Inbox" badge={3} onPress={() => onGo?.("/inbox")} />
      <BottomNavFab icon={glyph} label="New post" onPress={() => onGo?.("new")} />
      <BottomNavItem href="/me" icon={glyph} label="Profile" disabled onPress={() => onGo?.("/me")} />
    </BottomNav>
  );
}

test("the item that matches the path is the selected tab, and a press navigates", async () => {
  const onGo = jest.fn();
  await render(<Example onGo={onGo} />);
  expect(screen.getByLabelText("Bottom navigation").props.accessibilityRole).toBe("tablist");
  expect(screen.getByRole("tab", { name: "Home", selected: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("tab", { name: /Inbox/, selected: false }));
  expect(onGo).toHaveBeenCalledWith("/inbox");
});

test.each(["material", "ios", "floating", "underline"] as const)("%s presses and marks the active item", async (variant) => {
  const onGo = jest.fn();
  await render(<Example variant={variant} onGo={onGo} currentPath="/inbox" />);
  expect(screen.getByRole("tab", { name: /Inbox/, selected: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("tab", { name: "Home" }));
  expect(onGo).toHaveBeenCalledWith("/home");
});

test("a count is part of the item's name, and the words can be replaced", async () => {
  await render(
    <BottomNav>
      <BottomNavItem icon={glyph} label="Inbox" badge={3} />
      <BottomNavItem icon={glyph} label="Alerts" badge={120} badgeLabel="120 new alerts" />
    </BottomNav>,
  );
  expect(screen.getByRole("tab", { name: "Inbox, 3 unread" })).toBeTruthy();
  expect(screen.getByRole("tab", { name: "Alerts, 120 new alerts" })).toBeTruthy();
  expect(screen.getByText("99+", { includeHiddenElements: true })).toBeTruthy();
});

test("startsWith matches nested routes, and `active` wins over the path", async () => {
  await render(
    <BottomNav currentPath="/inbox/42" matchStrategy="startsWith">
      <BottomNavItem href="/inbox" icon={glyph} label="Inbox" />
      <BottomNavItem href="/home" icon={glyph} label="Home" active />
    </BottomNav>,
  );
  expect(screen.getByRole("tab", { name: "Inbox", selected: true })).toBeTruthy();
  expect(screen.getByRole("tab", { name: "Home", selected: true })).toBeTruthy();
});

test("a disabled item does nothing, the action button presses, and a hidden bar leaves the accessibility tree", async () => {
  const onGo = jest.fn();
  const view = await render(<Example onGo={onGo} />);
  await fireEvent.press(screen.getByRole("tab", { name: "Profile", disabled: true }));
  expect(onGo).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "New post" }));
  expect(onGo).toHaveBeenCalledWith("new");
  await view.rerender(<Example onGo={onGo} hidden />);
  expect(screen.queryByRole("tab", { name: "Home" })).toBeNull();
});

test("it is a bar on a phone, a rail from 600 points wide and a low bar in a low window, unless told otherwise", async () => {
  const before = Dimensions.get("window");
  const resize = (width: number, height: number) => act(async () => Dimensions.set({ window: { ...before, width, height } }));
  const shape = (id: string) => StyleSheet.flatten(screen.getByTestId(id).parent!.props.style);
  const direction = () => StyleSheet.flatten(screen.getAllByRole("tab", { name: "Home" })[0]!.props.style).flexDirection;
  await resize(390, 844);
  await render(<><Example testID="auto" /><Example testID="kept" layout="bar" accessibilityLabel="Kept" /></>);
  expect(shape("auto")).toMatchObject({ bottom: 0, start: 0, end: 0 });
  await resize(820, 1180);
  expect(shape("auto")).toMatchObject({ top: 0, bottom: 0, start: 0, width: 80 });
  expect(shape("auto").end).toBeUndefined();
  expect(shape("kept")).toMatchObject({ bottom: 0, start: 0, end: 0 });
  expect(screen.getAllByRole("tab", { name: "Home", selected: true })).toHaveLength(2);
  await resize(844, 390);
  expect(shape("auto")).toMatchObject({ bottom: 0, end: 0 });
  expect(direction()).toBe("row");
  await resize(before.width, before.height);
});
