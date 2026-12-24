import { fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { Button } from "@virtari-packages/native-button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger, type PopoverProps } from "../src";

const Example = (props: PopoverProps) => (
  <Popover {...props}>
    <PopoverTrigger asChild><Button>Share</Button></PopoverTrigger>
    <PopoverContent>
      Anyone with the link can view.
      <PopoverClose asChild><Button>Done</Button></PopoverClose>
    </PopoverContent>
  </Popover>
);

test("opens from its trigger and closes from inside", async () => {
  const onOpenChange = jest.fn();
  await render(<Example onOpenChange={onOpenChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Share", expanded: false }));
  expect(screen.getByText("Anyone with the link can view.")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Done" }));
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  await waitFor(() => expect(screen.queryByText("Anyone with the link can view.")).toBeNull());
});

test("screen readers stay inside unless modal is off", async () => {
  await render(<Example open />);
  expect(screen.queryByRole("button", { name: "Share" })).toBeNull();
  await screen.rerender(<Example open modal={false} />);
  expect(screen.getByRole("button", { name: "Share", expanded: true })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Done" })).toBeTruthy();
});
