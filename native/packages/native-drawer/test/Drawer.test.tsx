import { Text } from "react-native";
import { fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { Button } from "@virtari-packages/native-button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger, type DrawerContentProps, type DrawerProps } from "../src";

const Example = ({ content, ...props }: DrawerProps & { content?: DrawerContentProps }) => (
  <Drawer {...props}>
    <DrawerTrigger asChild><Button>Filters</Button></DrawerTrigger>
    <DrawerContent {...content}>
      <DrawerHeader><DrawerTitle>Filter orders</DrawerTitle></DrawerHeader>
      <DrawerBody><Text>Body</Text></DrawerBody>
      <DrawerFooter><DrawerClose asChild><Button>Apply</Button></DrawerClose></DrawerFooter>
    </DrawerContent>
  </Drawer>
);
const gone = () => waitFor(() => expect(screen.queryByText("Filter orders", { includeHiddenElements: true })).toBeNull());

test("opens from its trigger, covers the page and unmounts after closing", async () => {
  const onOpenChange = jest.fn();
  await render(<Example onOpenChange={onOpenChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Filters" }));
  expect(screen.getByRole("header", { name: "Filter orders" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Filters" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  await gone();
});

test("the handle moves between snap points without a drag", async () => {
  const onSnap = jest.fn();
  await render(<Example defaultOpen snapPoints={[0.4, 1]} defaultSnapPoint={0.4} onActiveSnapPointChange={onSnap} content={{ handleLabel: "Height" }} />);
  const handle = () => screen.getByRole("button", { name: "Height" });
  expect(handle().props.accessibilityValue ?? handle().props["aria-valuenow"]).toMatchObject({ now: 1, max: 2 });
  await fireEvent.press(handle());
  expect(onSnap).toHaveBeenLastCalledWith(1);
  await fireEvent(handle(), "accessibilityAction", { nativeEvent: { actionName: "decrement" } });
  expect(onSnap).toHaveBeenLastCalledWith(0.4);
});

test("with one height the handle closes, and a drawer that may not be dismissed has no such button", async () => {
  await render(<Example defaultOpen dismissible={false} />);
  expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  await screen.rerender(<Example defaultOpen />);
  await fireEvent.press(screen.getByRole("button", { name: "Close" }));
  await gone();
});

test("a drawer that is not modal leaves the page readable", async () => {
  await render(<Example defaultOpen modal={false} />);
  expect(screen.getByRole("button", { name: "Filters" })).toBeTruthy();
  expect(screen.getByText("Body")).toBeTruthy();
});
