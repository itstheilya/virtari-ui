import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Toggle } from "../src";

test("stays down after a press and says so", async () => {
  const onPressedChange = jest.fn();
  await render(<Toggle onPressedChange={onPressedChange}>Bold</Toggle>);
  await fireEvent.press(screen.getByRole("togglebutton", { name: "Bold" }));
  expect(onPressedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("togglebutton").props.accessibilityState).toMatchObject({ checked: true });
});

test("a controlled toggle keeps its state and a disabled one ignores presses", async () => {
  const onPressedChange = jest.fn();
  await render(<><Toggle pressed onPressedChange={onPressedChange}>One</Toggle><Toggle disabled onPressedChange={onPressedChange}>Two</Toggle></>);
  await fireEvent.press(screen.getByRole("togglebutton", { name: "Two" }));
  expect(onPressedChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("togglebutton", { name: "One" }));
  expect(onPressedChange).toHaveBeenCalledWith(false);
  expect(screen.getByRole("togglebutton", { name: "One" }).props.accessibilityState).toMatchObject({ checked: true });
});
