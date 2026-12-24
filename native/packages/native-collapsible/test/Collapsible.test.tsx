import { Button } from "@virtari-packages/native-button";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../src";

const Example = (props: React.ComponentProps<typeof Collapsible>) => (
  <Collapsible {...props}>
    <CollapsibleTrigger asChild><Button>Details</Button></CollapsibleTrigger>
    <CollapsibleContent>Order 1042</CollapsibleContent>
  </Collapsible>
);

test("a press opens it, and the trigger says so", async () => {
  await render(<Example />);
  expect(screen.queryByText("Order 1042")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Details", expanded: false }));
  expect(screen.getByText("Order 1042")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Details", expanded: true })).toBeTruthy();
});

test("controlled: it reports the wish and waits", async () => {
  const onOpenChange = jest.fn();
  await render(<Example open={false} onOpenChange={onOpenChange} />);
  await fireEvent.press(screen.getByRole("button"));
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(screen.queryByText("Order 1042")).toBeNull();
});

test("disabled does not open", async () => {
  await render(<Example disabled />);
  await fireEvent.press(screen.getByRole("button", { disabled: true }));
  expect(screen.queryByText("Order 1042")).toBeNull();
});
