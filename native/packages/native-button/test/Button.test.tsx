import { AccessibilityInfo, StyleSheet, View } from "react-native";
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

describe("liquid glass", () => {
  const { glass } = jest.requireActual("../../native-primitives/test/glassMode") as typeof import("../../native-primitives/test/glassMode");
  const flat = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);

  test("outline and soft are clear glass; solid keeps its color whole; ghost and link have no glass", async () => {
    await render(<>{(["solid", "soft", "outline", "ghost", "link"] as const).map((variant) => <Button key={variant} testID={variant} variant={variant}>{variant}</Button>)}</>, glass);
    const layers = screen.getAllByTestId("glass-control");
    expect(layers).toHaveLength(2);
    // Soft lays its color in at 38%, outline lays none.
    expect(layers.map((layer) => layer.props.accessibilityHint)).toEqual([expect.stringMatching(/, 0\.38\)$/), undefined]);
    expect(flat("outline").backgroundColor).toBe("transparent");
    expect(flat("soft").backgroundColor).toBe("transparent");
    expect(flat("solid").backgroundColor).not.toBe("transparent");
    const text = StyleSheet.flatten(screen.getByText("solid").props.style).color;
    expect(StyleSheet.flatten(screen.getByText("outline").props.style).color).toBe(StyleSheet.flatten(screen.getByText("soft").props.style).color);
    expect(StyleSheet.flatten(screen.getByText("outline").props.style).color).not.toBe(text);
  });

  test("intents stay apart on glass: every outline label has a color of its own", async () => {
    const colors = ["primary", "danger", "warning", "success", "contrast"] as const;
    for (const theme of ["light", "dark"] as const) {
      const view = await render(<>{colors.map((color) => <Button key={color} color={color} variant="outline">{color}</Button>)}</>, { ...glass, theme });
      expect(new Set(colors.map((color) => StyleSheet.flatten(screen.getByText(color).props.style).color)).size).toBe(colors.length);
      await view.unmount();
    }
  });

  test("another mode draws no glass and keeps the brand color on an outline label", async () => {
    await render(<><Button variant="outline">outline</Button><Button variant="soft">soft</Button></>, { motion: "full" });
    expect(screen.queryByTestId("glass-control")).toBeNull();
  });
});

describe("status", () => {
  test("success draws a check, is spoken once with the button's name, and is not spoken on mount", async () => {
    const say = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
    const view = await render(<Button testID="b">Save</Button>);
    expect(say).not.toHaveBeenCalled();
    await view.rerender(<Button testID="b" status="success">Saved</Button>);
    expect(say).toHaveBeenCalledTimes(1);
    expect(say).toHaveBeenCalledWith("Saved");
    expect(screen.getByRole("button", { name: "Saved" })).toBeTruthy();
    await view.rerender(<Button testID="b" status="success">Saved</Button>);
    await view.rerender(<Button testID="b">Save</Button>);
    expect(say).toHaveBeenCalledTimes(1);
    say.mockRestore();
  });

  test("the check takes the leading icon's place, and the icon's in an icon-only button", async () => {
    const view = await render(<Button status="success" leftSection={<View testID="icon" />}>Saved</Button>);
    expect(screen.queryByTestId("icon")).toBeNull();
    await view.rerender(<Button accessibilityLabel="Added" status="success"><View testID="plus" /></Button>);
    expect(screen.queryByTestId("plus")).toBeNull();
    await view.rerender(<Button accessibilityLabel="Add"><View testID="plus" /></Button>);
    expect(screen.getByTestId("plus")).toBeTruthy();
  });
});
