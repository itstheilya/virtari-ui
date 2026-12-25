import { AccessibilityInfo, Platform } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { FieldContext } from "@virtari-packages/native-core";
import { Checkbox, CheckboxCard, CheckboxField, CheckboxGroup, PillCheckbox, PillCheckboxItem } from "../src";

test("a field toggles from anywhere on its row and speaks its help", async () => {
  const onCheckedChange = jest.fn();
  await render(<CheckboxField label="Remember me" description="On this phone" onCheckedChange={onCheckedChange} />);
  const box = screen.getByRole("checkbox", { name: "Remember me", checked: false });
  expect(box.props.accessibilityHint).toBe("On this phone");
  await fireEvent.press(screen.getByText("Remember me"));
  expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  await fireEvent.press(screen.getByRole("checkbox", { checked: true }));
  expect(onCheckedChange).toHaveBeenLastCalledWith(false);
});

test("mixed becomes checked, and a controlled box keeps its value", async () => {
  const onCheckedChange = jest.fn();
  await render(<Checkbox accessibilityLabel="All" checked="indeterminate" onCheckedChange={onCheckedChange} />);
  await fireEvent.press(screen.getByRole("checkbox", { checked: "mixed" }));
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("checkbox", { checked: "mixed" })).toBeTruthy();
});

test("a group disables what is inside, except where a box says otherwise", async () => {
  const onCheckedChange = jest.fn();
  await render(
    <CheckboxGroup label="Extras" disabled>
      <CheckboxField label="One" onCheckedChange={onCheckedChange} />
      <CheckboxField label="Two" disabled={false} onCheckedChange={onCheckedChange} />
    </CheckboxGroup>,
  );
  await fireEvent.press(screen.getByRole("checkbox", { name: "One", disabled: true }));
  expect(onCheckedChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("checkbox", { name: "Two" }));
  expect(onCheckedChange).toHaveBeenCalledTimes(1);
});

test("a required group says so and shows its error", async () => {
  await render(<CheckboxGroup label="Terms" required error="Accept to go on"><CheckboxField label="Accept" /></CheckboxGroup>);
  expect(screen.getByLabelText("Terms, required")).toBeTruthy();
  expect(screen.getByText("Accept to go on")).toBeTruthy();
});

test("a bare box takes its name from the field, and read-only blocks it", async () => {
  const onCheckedChange = jest.fn();
  await render(<FieldContext.Provider value={{ label: "Newsletter", readOnly: true }}><Checkbox onCheckedChange={onCheckedChange} /></FieldContext.Provider>);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Newsletter" }));
  expect(onCheckedChange).not.toHaveBeenCalled();
});

test("cards and pills are checkboxes named by their words", async () => {
  await render(<>
    <CheckboxCard label="Support" trailing="€12" description="One day" />
    <PillCheckbox accessibilityLabel="Filters"><PillCheckboxItem defaultChecked>Unread</PillCheckboxItem></PillCheckbox>
  </>);
  expect(screen.getByRole("checkbox", { name: "Support" }).props.accessibilityHint).toBe("€12, One day");
  expect(screen.getByRole("checkbox", { name: "Unread", checked: true })).toBeTruthy();
});

test("a group's new error is told on iOS, and its live region is there before the words", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions").mockImplementation(() => undefined);
  announce.mockClear();
  const os = Platform.OS;
  Platform.OS = "ios";
  const view = await render(<CheckboxGroup testID="group" label="Terms"><CheckboxField label="Accept" /></CheckboxGroup>);
  const regions = () => screen.container.queryAll((node) => node.props.accessibilityLiveRegion === "polite");
  expect(regions().length).toBeGreaterThan(0);
  await view.rerender(<CheckboxGroup testID="group" label="Terms" error="Accept to go on"><CheckboxField label="Accept" /></CheckboxGroup>);
  await view.rerender(<CheckboxGroup testID="group" label="Terms" error="Accept to go on"><CheckboxField label="Accept" /></CheckboxGroup>);
  expect(announce.mock.calls).toEqual([["Accept to go on", { queue: true }]]);
  Platform.OS = os;
});
