import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Textarea, TextareaField } from "../src";

test("is a multiline input that grows between its row limits", async () => {
  await render(<Textarea placeholder="Notes" minRows={2} maxRows={4} />);
  const input = screen.getByPlaceholderText("Notes");
  expect(input.props.multiline).toBe(true);
  // 16 point text has 24 point lines; an md row is as tall as an md input.
  expect(input).toHaveStyle({ fontSize: 16, lineHeight: 24, minHeight: 2 * 24 + 18, maxHeight: 4 * 24 + 18 });
});

test("autoGrow off keeps it at minRows", async () => {
  await render(<Textarea placeholder="Notes" autoGrow={false} />);
  expect(screen.getByPlaceholderText("Notes")).toHaveStyle({ minHeight: 3 * 24 + 18, maxHeight: 3 * 24 + 18 });
});

test("the field names it, counts it and marks it invalid", async () => {
  const onChangeText = jest.fn();
  await render(<TextareaField label="Bio" error="Too long" showCounter maxLength={10} onChangeText={onChangeText} testID="bio" />);
  const input = screen.getByTestId("bio");
  expect(input.props).toMatchObject({ accessibilityLabel: "Bio", accessibilityHint: "Too long", maxLength: 10 });
  await fireEvent.changeText(input, "hello");
  expect(onChangeText).toHaveBeenCalledWith("hello");
  expect(screen.getByText("5/10")).toBeTruthy();
});
