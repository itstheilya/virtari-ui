import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Button } from "../src";

test("presses and is announced as a button with its label", async () => {
  const onPress = jest.fn();
  await render(<Button onPress={onPress}>Save</Button>);
  await fireEvent.press(screen.getByRole("button", { name: "Save" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("loading blocks presses, says so and keeps the label's space", async () => {
  const onPress = jest.fn();
  await render(<Button loading loadingText="Saving" onPress={onPress}>Save</Button>);
  const button = screen.getByRole("button", { name: "Saving", busy: true });
  await fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
  expect(screen.getByText("Save")).toBeTruthy();
});

test("disabled blocks presses", async () => {
  const onPress = jest.fn();
  await render(<Button disabled onPress={onPress}>Save</Button>);
  await fireEvent.press(screen.getByRole("button", { disabled: true }));
  expect(onPress).not.toHaveBeenCalled();
});
