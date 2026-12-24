import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Select, SelectContent, SelectField, SelectItem, SelectTrigger, SelectValue, foldText } from "../src";

const CITIES = ["Berlin", "Dubai", "Lima", "London", "Madrid", "Oslo", "Paris", "Rome", "Tokyo", "Zürich"];
const list = (names: string[]) => names.map((name) => <SelectItem key={name} value={name.toLowerCase()}>{name}</SelectItem>);

test("shows the chosen label before it was ever opened, with its field's name, hint and state", async () => {
  await render(
    <SelectField label="City" description="Where you work" error="Pick another" required>
      <Select defaultValue="lima"><SelectTrigger><SelectValue placeholder="Choose" /></SelectTrigger><SelectContent>{list(CITIES)}</SelectContent></Select>
    </SelectField>,
  );
  const field = screen.getByRole("combobox", { name: /City/, expanded: false });
  expect(field).toHaveAccessibilityValue({ text: "Lima" });
  expect(field.props.accessibilityHint).toBe("Pick another Where you work required");
  expect(screen.getByText("Lima")).toBeTruthy();
});

test("a short list is a menu: choosing sets the value once and closes", async () => {
  const onValueChange = jest.fn();
  await render(
    <Select onValueChange={onValueChange}>
      <SelectTrigger accessibilityLabel="City"><SelectValue placeholder="Choose" /></SelectTrigger>
      <SelectContent>{list(["Berlin", "Lima"])}</SelectContent>
    </Select>,
  );
  await fireEvent.press(screen.getByRole("combobox"));
  expect(screen.queryByRole("searchbox")).toBeNull();
  await fireEvent.press(screen.getByRole("option", { name: "Lima", selected: false }));
  expect(onValueChange.mock.calls).toEqual([["lima"]]);
  expect(screen.getByRole("combobox")).toHaveAccessibilityValue({ text: "Lima" });
});

test("a long list is a sheet whose search ignores case and accents", async () => {
  await render(
    <Select defaultOpen>
      <SelectTrigger accessibilityLabel="City"><SelectValue /></SelectTrigger>
      <SelectContent emptyMessage="No such city">{list(CITIES)}</SelectContent>
    </Select>,
  );
  await fireEvent.changeText(screen.getByRole("searchbox"), "ZUR");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  expect(screen.getByRole("option", { name: "Zürich" })).toBeTruthy();
  await fireEvent.changeText(screen.getByRole("searchbox"), "nowhere");
  expect(screen.getByText("No such city")).toBeTruthy();
});

test("clearing empties the value and tells the app, without opening", async () => {
  const onValueChange = jest.fn(), onClear = jest.fn();
  await render(
    <Select defaultValue="lima" onValueChange={onValueChange}>
      <SelectTrigger clearable clearLabel="Remove city" onClear={onClear}><SelectValue placeholder="Choose" /></SelectTrigger>
      <SelectContent>{list(["Berlin", "Lima"])}</SelectContent>
    </Select>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Remove city" }));
  expect(onValueChange).toHaveBeenCalledWith("");
  expect(onClear).toHaveBeenCalled();
  expect(screen.getByText("Choose")).toBeTruthy();
  expect(screen.queryByRole("option")).toBeNull();
});

test("disabled and read-only fields do not open", async () => {
  const { rerender } = await render(<Select disabled><SelectTrigger><SelectValue placeholder="Choose" /></SelectTrigger><SelectContent>{list(["Berlin"])}</SelectContent></Select>);
  await fireEvent.press(screen.getByRole("combobox", { disabled: true }));
  await rerender(<Select><SelectTrigger readOnly><SelectValue placeholder="Choose" /></SelectTrigger><SelectContent>{list(["Berlin"])}</SelectContent></Select>);
  await fireEvent.press(screen.getByRole("combobox"));
  await act(async () => {});
  expect(screen.queryByRole("option")).toBeNull();
});

test("folding joins the letters Persian and Arabic keyboards type differently", () => {
  expect(foldText("كتابي")).toBe(foldText("کتابی"));
  expect(foldText("Straße Ærø")).toBe("strasse æro");
});
