import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxLoading, ComboboxOptions, ComboboxTrigger, type ComboboxProps } from "../src";

const ITEMS = [{ value: "color", label: "Color" }, { value: "motion", label: "Motion" }, { value: "type", label: "Type", disabled: true }];
const App = (props: Partial<ComboboxProps>) => (
  <Combobox items={ITEMS} {...props}>
    <ComboboxTrigger accessibilityLabel="Topic" placeholder="Pick" clearable />
    <ComboboxContent>
      <ComboboxInput placeholder="Search topics" />
      <ComboboxList>
        <ComboboxLoading>Wait</ComboboxLoading>
        <ComboboxOptions>{(item) => <ComboboxItem key={item.value} value={item.value}>{item.label}</ComboboxItem>}</ComboboxOptions>
        <ComboboxEmpty>Nothing</ComboboxEmpty>
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
);

test("searches, chooses one, closes and starts the next visit with the whole list", async () => {
  const onValueChange = jest.fn();
  await render(<App onValueChange={onValueChange} />);
  await fireEvent.press(screen.getByRole("combobox", { name: "Topic" }));
  await fireEvent.changeText(screen.getByRole("searchbox", { name: "Search topics" }), "mot");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  await fireEvent.press(screen.getByRole("option", { name: "Motion" }));
  expect(onValueChange).toHaveBeenCalledWith("motion");
  expect(screen.getByRole("combobox")).toHaveAccessibilityValue({ text: "Motion" });
  await fireEvent.press(screen.getByRole("combobox"));
  expect(screen.getAllByRole("option")).toHaveLength(3);
  expect(screen.getByRole("option", { selected: true, name: "Motion" })).toBeTruthy();
});

test("multiple keeps the sheet open, toggles, and skips disabled items", async () => {
  const onValueChange = jest.fn();
  await render(<App multiple defaultOpen defaultValue={["color"]} onValueChange={onValueChange} />);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Motion" }));
  await fireEvent.press(screen.getByRole("checkbox", { name: "Color" }));
  await fireEvent.press(screen.getByRole("checkbox", { name: "Type" }));
  expect(onValueChange.mock.calls).toEqual([[["color", "motion"]], [["motion"]]]);
  await fireEvent.press(screen.getByRole("button", { name: "Done" }));
  expect(screen.queryByRole("checkbox")).toBeNull();
});

test("a screen reader can remove a chip from the field", async () => {
  const onValueChange = jest.fn();
  await render(<App multiple defaultValue={["color", "motion"]} onValueChange={onValueChange} />);
  const field = screen.getByRole("combobox");
  expect(field.props.accessibilityActions).toContainEqual({ name: "remove:motion", label: "Remove Motion" });
  await fireEvent(field, "accessibilityAction", { nativeEvent: { actionName: "remove:motion" } });
  expect(onValueChange).toHaveBeenCalledWith(["color"]);
});

test("the app can do the searching, and loading replaces the rows", async () => {
  const onSearchChange = jest.fn();
  const { rerender } = await render(<App defaultOpen onSearchChange={onSearchChange} />);
  await fireEvent.changeText(screen.getByRole("searchbox"), "zzz");
  expect(onSearchChange).toHaveBeenLastCalledWith("zzz");
  expect(screen.getAllByRole("option")).toHaveLength(3);
  await rerender(<App defaultOpen loading onSearchChange={onSearchChange} />);
  expect(screen.getByText("Wait")).toBeTruthy();
  expect(screen.queryByRole("option")).toBeNull();
  await rerender(<App defaultOpen items={[]} onSearchChange={onSearchChange} />);
  expect(screen.getByText("Nothing")).toBeTruthy();
});
