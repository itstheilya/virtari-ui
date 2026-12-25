import { StyleSheet } from "react-native";
import { FieldContext } from "@virtari-packages/native-core";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { SegmentedControl, SegmentedControlItem, type SegmentedControlProps } from "../src";

function Example(props: SegmentedControlProps) {
  return (
    <SegmentedControl accessibilityLabel="Range" defaultValue="day" {...props}>
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month" disabled>Month</SegmentedControlItem>
    </SegmentedControl>
  );
}

test("it is a radio group whose press checks a segment", async () => {
  const onValueChange = jest.fn();
  await render(<Example onValueChange={onValueChange} />);
  expect(screen.getByLabelText("Range").props.accessibilityRole).toBe("radiogroup");
  expect(screen.getByRole("radio", { name: "Day", checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("radio", { name: "Week" }));
  expect(onValueChange).toHaveBeenCalledWith("week");
  expect(screen.getByRole("radio", { name: "Week", checked: true })).toBeTruthy();
  expect(screen.getByRole("radio", { name: "Day", checked: false })).toBeTruthy();
});

test("a disabled segment, a disabled control and a read-only control do not change", async () => {
  const onValueChange = jest.fn();
  const view = await render(<Example onValueChange={onValueChange} />);
  await fireEvent.press(screen.getByRole("radio", { name: "Month", disabled: true }));
  await view.rerender(<Example onValueChange={onValueChange} disabled />);
  await fireEvent.press(screen.getByRole("radio", { name: "Week", disabled: true }));
  await view.rerender(<Example onValueChange={onValueChange} readOnly />);
  await fireEvent.press(screen.getByRole("radio", { name: "Week" }));
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.getByRole("radio", { name: "Day", checked: true })).toBeTruthy();
});

test("it takes its name and disabled state from the field around it", async () => {
  await render(
    <FieldContext.Provider value={{ label: "Billing period", disabled: true }}>
      <SegmentedControl defaultValue="a"><SegmentedControlItem value="a">Monthly</SegmentedControlItem></SegmentedControl>
    </FieldContext.Provider>,
  );
  expect(screen.getByLabelText("Billing period")).toBeTruthy();
  expect(screen.getByRole("radio", { name: "Monthly", disabled: true })).toBeTruthy();
});

test("a full-width control stops at a readable width, unless it is given one", async () => {
  await render(<><Example fullWidth testID="capped" /><Example fullWidth testID="own" accessibilityLabel="Own" style={{ width: 900 }} /></>);
  const root = (id: string) => StyleSheet.flatten(screen.getByTestId(id).parent!.props.style);
  expect(root("capped")).toMatchObject({ alignSelf: "stretch", maxWidth: 640 });
  expect(root("own").maxWidth).toBeUndefined();
});
