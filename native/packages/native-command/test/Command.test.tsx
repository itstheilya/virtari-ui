import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Command, CommandDialog, commandScore } from "../src";

const names = () => screen.getAllByRole("button").map((row) => row.props.accessibilityLabel ?? row.props.testID).length;

test("fuzzy scores put beginnings of words first and need every word", () => {
  expect(commandScore("New project", "np")).toBeGreaterThan(commandScore("Snap to grid", "np"));
  expect(commandScore("Project settings", "settings project")).toBeGreaterThan(0);
  expect(commandScore("Calendar", "cald")).toBeGreaterThan(0);
  expect(commandScore("Calendar", "calx")).toBe(0);
  expect(commandScore("Dark mode", "night", ["night"])).toBeGreaterThan(0);
  expect(commandScore("Café", "cafe")).toBe(1);
});

const Palette = ({ run, ...props }: { run: (value: string) => void; shouldFilter?: boolean }) => (
  <Command.Root {...props}>
    <Command.Input />
    <Command.List>
      <Command.Group heading="Go to"><Command.Item onSelect={run}>Reset project</Command.Item></Command.Group>
      <Command.Group heading="Create"><Command.Item value="new" keywords={["add"]} onSelect={run}>Project new</Command.Item><Command.Item disabled onSelect={run}>Project import</Command.Item></Command.Group>
      <Command.Empty>Nothing here</Command.Empty>
    </Command.List>
  </Command.Root>
);

test("typing keeps matches with their heading, best group first, and return runs the best one", async () => {
  const run = jest.fn();
  await render(<Palette run={run} />);
  expect(names()).toBe(3);
  await fireEvent.changeText(screen.getByRole("searchbox"), "project");
  const order = screen.getAllByText(/Go to|Create/).map((heading) => heading.props.children);
  expect(order).toEqual(["Create", "Go to"]);
  await fireEvent(screen.getByRole("searchbox"), "submitEditing", { nativeEvent: { text: "project" } });
  expect(run).toHaveBeenLastCalledWith("new");
  await fireEvent.changeText(screen.getByRole("searchbox"), "reset");
  expect(screen.queryByText("Create")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Reset project" }));
  expect(run).toHaveBeenLastCalledWith("Reset project");
  await fireEvent.changeText(screen.getByRole("searchbox"), "zzz");
  expect(screen.getByText("Nothing here")).toBeTruthy();
});

test("without filtering the app's items stay as given", async () => {
  await render(<Palette run={() => {}} shouldFilter={false} />);
  await fireEvent.changeText(screen.getByRole("searchbox"), "zzz");
  expect(screen.getByRole("button", { name: "Reset project" })).toBeTruthy();
  expect(screen.queryByText("Nothing here")).toBeNull();
});

test("the dialog focuses its search, and cancel asks to close", async () => {
  const onOpenChange = jest.fn();
  await render(<CommandDialog open onOpenChange={onOpenChange}><Command.Input /><Command.List><Command.Item>Calendar</Command.Item></Command.List></CommandDialog>);
  expect(screen.getByRole("searchbox").props.autoFocus).toBe(true);
  await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
