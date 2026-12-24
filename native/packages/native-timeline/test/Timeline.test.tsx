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
