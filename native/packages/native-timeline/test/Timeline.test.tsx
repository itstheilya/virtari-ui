import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Timeline, TimelineConnector, TimelineContent, TimelineIndicator, TimelineItem, TimelineTitle, type TimelineItemProps, type TimelineProps } from "../src";

const Step = ({ title, ...props }: TimelineItemProps & { title: string }) => (
  <TimelineItem {...props}><TimelineIndicator /><TimelineConnector testID="line" /><TimelineContent><TimelineTitle>{title}</TimelineTitle></TimelineContent></TimelineItem>
);
const Example = (props: TimelineProps) => (
  <Timeline {...props}><Step title="Ordered" status="complete" /><Step title="Paid" status="error" /><Step title="Shipped" /></Timeline>
);

test("the state of an item is spoken, and a plain item has none", async () => {
  await render(<Example statusLabels={{ error: "Fehlgeschlagen" }} />);
  expect(screen.getByLabelText("Completed")).toBeTruthy();
  expect(screen.getByLabelText("Fehlgeschlagen")).toBeTruthy();
  expect(screen.queryByLabelText("Not started")).toBeNull();
  expect(screen.getByRole("header", { name: "Shipped" })).toBeTruthy();
});

test("the last item draws no line", async () => {
  await render(<Example />);
  expect(screen.getAllByTestId("line", { includeHiddenElements: true })).toHaveLength(2);
});

test("onPress turns the item into one named button", async () => {
  const onPress = jest.fn();
  await render(
    <Timeline><TimelineItem status="active" onPress={onPress}><TimelineIndicator /><TimelineContent><TimelineTitle>Packed</TimelineTitle></TimelineContent></TimelineItem></Timeline>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Current, Packed" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("content goes to both sides only when the timeline itself is wide enough", async () => {
  await render(<Timeline align="alternate" testID="timeline"><Step title="Ordered" testID="first" /><Step title="Paid" /></Timeline>);
  const gap = () => StyleSheet.flatten((screen.getByTestId("first").children[0] as unknown as { props: { style: object[] } }).props.style) as { gap: number };
  const size = (width: number) => fireEvent(screen.getByTestId("timeline"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width, height: 300 } } });
  // The test window is 750 points wide, under 768.
  const narrow = gap().gap;
  await size(900);
  expect(gap().gap).toBe(20);
  expect(narrow).not.toBe(20);
  await size(400);
  expect(gap().gap).toBe(narrow);
});
