import { useState } from "react";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { ColorPicker, type ColorPickerProps } from "../src";

// The hue also has a text field, with the same name and another role.
const slider = (name: string) => screen.getByRole("adjustable", { name });
const adjust = (name: string, actionName: "increment" | "decrement") =>
  fireEvent(slider(name), "accessibilityAction", { nativeEvent: { actionName } });

test("every channel is an adjustable with a spoken value that moves without a gesture", async () => {
  const onValueChange = jest.fn(), onValueCommit = jest.fn();
  await render(<ColorPicker mode="solid" defaultValue="#804040" onValueChange={onValueChange} onValueCommit={onValueCommit} />);
  expect(slider("Hue")).toHaveAccessibilityValue({ min: 0, max: 360, now: 0, text: "0°" });
  await adjust("Hue", "increment");
  expect(slider("Hue")).toHaveAccessibilityValue({ now: 5, text: "5°" });
  await adjust("Alpha", "decrement");
  await adjust("Brightness", "increment");
  expect(onValueChange).toHaveBeenCalledTimes(3);
  expect(onValueCommit).toHaveBeenLastCalledWith(expect.stringMatching(/^#[\dA-F]{6}F2$/), expect.objectContaining({ format: "hsl" }));
});

test("hue is kept through black and gray", async () => {
  await render(<ColorPicker mode="solid" defaultValue="#204080" swatches={["#000000", { color: "#808080", label: "Gray" }]} />);
  await fireEvent.press(screen.getByRole("button", { name: "#000000" }));
  expect(slider("Hue")).toHaveAccessibilityValue({ now: 220 });
  await fireEvent.press(screen.getByRole("button", { name: "Gray" }));
  expect(slider("Hue")).toHaveAccessibilityValue({ now: 220 });
  expect(screen.getByRole("button", { name: "Gray", selected: true })).toBeTruthy();
});

test("typing accepts what parses, flags what does not, and keeps alpha", async () => {
  const onValueChange = jest.fn();
  await render(<ColorPicker mode="solid" defaultFormat="hex" defaultValue="#11223380" onValueChange={onValueChange} />);
  const hex = screen.getByLabelText("Hex");
  await fireEvent(hex, "focus");
  await fireEvent.changeText(hex, "#ff00");
  expect(onValueChange).toHaveBeenLastCalledWith("#FFFF0000", expect.anything());
  await fireEvent.changeText(hex, "#ff00f");
  expect(screen.getByLabelText("Hex").props["aria-invalid"]).toBe(true);
  await fireEvent.changeText(hex, "oklch(62.8% 0.2577 29.23 / 0.5)");
  expect(onValueChange).toHaveBeenLastCalledWith("#FF000080", expect.anything());
  await fireEvent.changeText(hex, "#00FF00");
  expect(onValueChange).toHaveBeenLastCalledWith("#00FF0080", expect.anything());
  await fireEvent(hex, "blur");
  expect(screen.getByLabelText("Hex").props.value).toBe("#00FF00");
});

test("a controlled picker follows its value and does not move without it", async () => {
  const view = await render(<ColorPicker mode="solid" value="#FF0000" />);
  await adjust("Hue", "increment");
  expect(slider("Hue")).toHaveAccessibilityValue({ now: 0 });
  await view.rerender(<ColorPicker mode="solid" value="#00FF00" />);
  expect(slider("Hue")).toHaveAccessibilityValue({ now: 120 });
});

test("gradient stops keep their identity when the parent echoes the string, and can be added and removed", async () => {
  function Echo(props: ColorPickerProps) {
    const [value, setValue] = useState<string>("linear-gradient(90deg, #FF0000 0%, #0000FF 100%)");
    return <ColorPicker {...props} value={value} onValueChange={setValue} />;
  }
  await render(<Echo />);
  await fireEvent(screen.getByTestId("gradient-track"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 40 } } });
  await fireEvent.press(screen.getByText("Add stop"));
  expect(slider("Stop 2, #800080")).toHaveAccessibilityValue({ now: 50 });
  await adjust("Stop 2, #800080", "increment");
  expect(slider("Stop 2, #800080")).toHaveAccessibilityValue({ now: 55 });
  await fireEvent.press(screen.getByText("Remove stop"));
  expect(screen.queryByLabelText(/^Stop 3/)).toBeNull();
  expect(screen.getByRole("button", { name: "Remove stop", disabled: true })).toBeTruthy();
});

test("disabled and read-only pickers do not change", async () => {
  const onValueChange = jest.fn();
  const view = await render(<ColorPicker disabled mode="solid" defaultValue="#336699" swatches={["#000"]} onValueChange={onValueChange} />);
  await adjust("Hue", "increment");
  await fireEvent.press(screen.getByRole("button", { name: "#000000" }));
  await view.rerender(<ColorPicker readOnly mode="solid" defaultValue="#336699" onValueChange={onValueChange} />);
  await adjust("Hue", "increment");
  expect(onValueChange).not.toHaveBeenCalled();
});
