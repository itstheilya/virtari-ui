import { Text } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { ScrollArea } from "../src";

const scrolled = (x: number, length = 1000) => ({ nativeEvent: { contentOffset: { x, y: 0 }, contentSize: { width: length, height: 40 }, layoutMeasurement: { width: 300, height: 40 } } });
const area = (props: React.ComponentProps<typeof ScrollArea>) => <ScrollArea orientation="horizontal" viewportProps={{ testID: "view" }} {...props}><Text>Item</Text></ScrollArea>;

test("arrows say which way is used up", async () => {
  await render(area({ arrows: true, labels: { end: "Weiter" } }));
  await fireEvent.scroll(screen.getByTestId("view"), scrolled(0));
  expect(screen.getByRole("button", { name: "Scroll to start", disabled: true })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Weiter", disabled: false })).toBeTruthy();
  await fireEvent.scroll(screen.getByTestId("view"), scrolled(700));
  expect(screen.getByRole("button", { name: "Weiter", disabled: true })).toBeTruthy();
});

test("right-to-left starts at the far left offset", async () => {
  await render(area({ arrows: true }), { dir: "rtl" });
  await fireEvent.scroll(screen.getByTestId("view"), scrolled(700));
  expect(screen.getByRole("button", { name: "Scroll to start", disabled: true })).toBeTruthy();
});

test("the end is reported once, and again after more content came in", async () => {
  const onEndReached = jest.fn();
  await render(area({ onEndReached, endThreshold: 100 }));
  const view = screen.getByTestId("view");
  await fireEvent(view, "contentSizeChange", 1000, 40);
  await fireEvent.scroll(view, scrolled(400));
  expect(onEndReached).not.toHaveBeenCalled();
  await fireEvent.scroll(view, scrolled(620));
  await fireEvent.scroll(view, scrolled(690));
  expect(onEndReached).toHaveBeenCalledTimes(1);
  await fireEvent(view, "contentSizeChange", 1600, 40);
  await fireEvent.scroll(view, scrolled(1300, 1600));
  expect(onEndReached).toHaveBeenCalledTimes(2);
});

test("a marquee can be paused, and with reduced motion it is a plain row", async () => {
  await render(area({ marquee: true }), { motion: "full" });
  await fireEvent.press(screen.getByRole("button", { name: "Pause" }));
  expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  await screen.unmount();
  await render(area({ marquee: true }));
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getAllByText("Item")).toHaveLength(1);
});
