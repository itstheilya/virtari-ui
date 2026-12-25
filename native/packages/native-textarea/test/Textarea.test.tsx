import { Dimensions } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Textarea, TextareaField } from "../src";

// The test environment enlarges text twice. These measure at the default size unless they say otherwise.
let dimensions: jest.SpyInstance;
beforeEach(() => { dimensions = jest.spyOn(Dimensions, "get").mockReturnValue({ width: 390, height: 844, scale: 2, fontScale: 1 }); });
afterEach(() => dimensions.mockRestore());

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

test("rows are counted in the reader's text size", async () => {
  dimensions.mockReturnValue({ width: 390, height: 844, scale: 2, fontScale: 2 });
  await render(<Textarea placeholder="Notes" minRows={2} maxRows={4} />);
  expect(screen.getByPlaceholderText("Notes")).toHaveStyle({ minHeight: 2 * 48 + 18, maxHeight: 4 * 48 + 18 });
});
