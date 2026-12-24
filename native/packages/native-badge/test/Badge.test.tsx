import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Badge } from "../src";

test("is plain text until it has an action", async () => {
  await render(<Badge>Draft</Badge>);
  expect(screen.getByText("Draft")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});

test("the remove button is named after the label", async () => {
  const onRemove = jest.fn();
  await render(<Badge onRemove={onRemove}>Design</Badge>);
  await fireEvent.press(screen.getByRole("button", { name: "Remove Design" }));
  expect(onRemove).toHaveBeenCalledTimes(1);
});

test("a pressable badge offers removal as an accessibility action", async () => {
  const onRemove = jest.fn(), onPress = jest.fn();
  await render(<Badge onPress={onPress} onRemove={onRemove} removeLabel="Entfernen">Design</Badge>);
  const badge = screen.getByRole("button", { name: "Design" });
  expect(badge.props.accessibilityActions).toEqual([{ name: "delete", label: "Entfernen" }]);
  await fireEvent(badge, "accessibilityAction", { nativeEvent: { actionName: "delete" } });
  expect(onRemove).toHaveBeenCalledTimes(1);
  expect(onPress).not.toHaveBeenCalled();
});

test("a dot alone is hidden unless it is named", async () => {
  await render(<><Badge dotOnly testID="plain" /><Badge dotOnly accessibilityLabel="Online" /></>);
  expect(screen.queryByTestId("plain")).toBeNull();
  expect(screen.getByRole("image", { name: "Online" })).toBeTruthy();
});

test("a changing count reads as its new value only", async () => {
  const view = await render(<Badge>{9}</Badge>, { motion: "full" });
  await view.rerender(<Badge>{10}</Badge>);
  expect(screen.getByText("10")).toBeTruthy();
  expect(screen.queryByText("9")).toBeNull();
});
