import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { FieldContext } from "@virtari-packages/native-core";
import { Switch } from "../src";

test("a tap toggles it and it is announced as a switch", async () => {
  const onCheckedChange = jest.fn();
  await render(<Switch accessibilityLabel="Sounds" onCheckedChange={onCheckedChange} />);
  await fireEvent.press(screen.getByRole("switch", { name: "Sounds", checked: false }));
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("switch", { checked: true })).toBeTruthy();
});

test("a controlled switch keeps its value", async () => {
  await render(<Switch accessibilityLabel="Sounds" checked={false} />);
  await fireEvent.press(screen.getByRole("switch"));
  expect(screen.getByRole("switch", { checked: false })).toBeTruthy();
});

test("disabled and read-only block it, and a field names it", async () => {
  const onCheckedChange = jest.fn();
  await render(<>
    <Switch accessibilityLabel="Off" disabled onCheckedChange={onCheckedChange} />
    <FieldContext.Provider value={{ label: "Locked", readOnly: true }}><Switch onCheckedChange={onCheckedChange} /></FieldContext.Provider>
  </>);
  await fireEvent.press(screen.getByRole("switch", { name: "Off", disabled: true }));
  await fireEvent.press(screen.getByRole("switch", { name: "Locked" }));
  expect(onCheckedChange).not.toHaveBeenCalled();
});
