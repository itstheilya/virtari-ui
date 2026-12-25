import { Dimensions } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Avatar, avatarSlot } from "../src";

test("is announced by name, whether the picture loads or not", async () => {
  await render(<Avatar src="https://example.com/a.png" alt="Aria Hosseini" fallback="AH" />);
  expect(screen.getByRole("image", { name: "Aria Hosseini" })).toBeTruthy();
  const pictures = () => screen.container.queryAll((node) => !!node.props.source);
  await fireEvent(pictures()[0]!, "error");
  expect(screen.getByRole("image", { name: "Aria Hosseini" })).toBeTruthy();
  expect(pictures()).toHaveLength(0);
});

test("an empty alt hides it", async () => {
  await render(<Avatar alt="" fallback="AH" />);
  expect(screen.queryByRole("image")).toBeNull();
});

test("a key always gets the same color, the one the web gives", () => {
  expect(avatarSlot("user-1")).toBe(avatarSlot("user-1"));
  expect(avatarSlot("AH")).toBe("7");
});

test.each([[1, 40], [1.5, 60], [3, 80]])("at text size %s the md circle is %s points, and never more than twice", async (fontScale, side) => {
  const dimensions = jest.spyOn(Dimensions, "get").mockReturnValue({ width: 390, height: 844, scale: 2, fontScale });
  await render(<Avatar testID="a" fallback="AH" />);
  expect(screen.getByTestId("a")).toHaveStyle({ width: side, height: side });
  expect(screen.getByText("AH", { includeHiddenElements: true }).props.maxFontSizeMultiplier).toBe(2);
  dimensions.mockRestore();
});
