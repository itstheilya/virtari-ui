import { useEffect } from "react";
import { AccessibilityInfo, Platform, Text, TextInput } from "react-native";
import { useFieldControl } from "@virtari-packages/native-core";
import { useLabelTarget } from "@virtari-packages/native-label";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { FIELD_LAYOUT, Field, FieldGrid, FieldSpan, Fieldset, FieldsetDescription, FieldsetLegend, columnsThatFit } from "../src";

/** Stands in for any control: it shows what it read from its field. */
function Probe({ onFocus, report }: { onFocus?: () => void; report?: (state: ReturnType<typeof useFieldControl>) => void }) {
  const control = useFieldControl({});
  useLabelTarget(onFocus);
  useEffect(() => { report?.(control); });
  return <TextInput testID="control" {...control.accessibilityProps} editable={!control.disabled} />;
}

test("gives the control its name, hint and state", async () => {
  const report = jest.fn();
  await render(
    <Field label="Email" description="We never share it." error="Enter a valid email." required readOnly>
      <Probe report={report} />
    </Field>,
  );
  const control = screen.getByTestId("control");
  expect(control.props.accessibilityLabel).toBe("Email");
  expect(control.props.accessibilityHint).toBe("Enter a valid email. We never share it. required");
  expect(control.props.accessibilityLabelledBy).toBe(screen.getByText(/^Email/).props.nativeID);
  expect(report).toHaveBeenLastCalledWith(expect.objectContaining({ invalid: true, required: true, readOnly: true, disabled: false }));
});

test("an error makes the field invalid unless invalid says otherwise", async () => {
  const report = jest.fn();
  const view = await render(<Field label="Name" error="Too short"><Probe report={report} /></Field>);
  expect(report).toHaveBeenLastCalledWith(expect.objectContaining({ invalid: true }));
  await view.rerender(<Field label="Name" error="Too short" invalid={false}><Probe report={report} /></Field>);
  expect(report).toHaveBeenLastCalledWith(expect.objectContaining({ invalid: false }));
});

test("a press on the label focuses the control", async () => {
  const focus = jest.fn();
  await render(<Field label="Email"><Probe onFocus={focus} /></Field>);
  await fireEvent.press(screen.getByText("Email"));
  expect(focus).toHaveBeenCalledTimes(1);
});

test("a new error is announced politely, and not when the field mounts with it", async () => {
  const os = Platform.OS;
  Platform.OS = "ios";
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions").mockImplementation(() => undefined);
  try {
    const view = await render(<Field label="Email" error="Required"><Probe /></Field>);
    expect(announce).not.toHaveBeenCalled();
    await view.rerender(<Field label="Email" error="Enter a valid email."><Probe /></Field>);
    expect(announce).toHaveBeenCalledWith("Enter a valid email.", { queue: true });
    expect(screen.getByText("Enter a valid email.")).toBeTruthy();
    await view.rerender(<Field label="Email"><Probe /></Field>);
    expect(announce).toHaveBeenCalledTimes(1);
  } finally {
    Platform.OS = os;
    announce.mockRestore();
  }
});

test("a fieldset disables and invalidates what is inside, and is named by its legend", async () => {
  const report = jest.fn();
  await render(
    <Fieldset disabled invalid testID="group">
      <FieldsetLegend required>Billing</FieldsetLegend>
      <FieldsetDescription>Used for invoices.</FieldsetDescription>
      <Field label="City"><Probe report={report} /></Field>
      <Text>after</Text>
    </Fieldset>,
  );
  expect(report).toHaveBeenLastCalledWith(expect.objectContaining({ disabled: true, invalid: true }));
  const group = screen.getByTestId("group");
  expect(group.props["aria-label"]).toBe("Billing");
  expect(group.props.accessibilityHint).toBe("Used for invoices.");
  expect(screen.getByText(/^Billing/)).toBeTruthy();
});

const layout = (width: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height: 80 } } });

test("labelPlacement auto moves the label beside the control by the field's own width, and keeps the control", async () => {
  await render(<Field testID="field" label="Company" labelPlacement="auto"><Probe /></Field>);
  const field = screen.getByTestId("field");
  const control = screen.getByTestId("control");
  expect(field).not.toHaveStyle({ flexDirection: "row" });
  await fireEvent(field, "layout", layout(FIELD_LAYOUT.side));
  expect(screen.getByTestId("field")).toHaveStyle({ flexDirection: "row" });
  // The same input, not a new one: typed text and focus survive a rotation.
  expect(screen.getByTestId("control")).toBe(control);
  await fireEvent(screen.getByTestId("field"), "layout", layout(FIELD_LAYOUT.side - 1));
  expect(screen.getByTestId("field")).not.toHaveStyle({ flexDirection: "row" });
});

test("labelPlacement top never measures, and side needs no width", async () => {
  const view = await render(<Field testID="field" label="Company"><Probe /></Field>);
  await fireEvent(screen.getByTestId("field"), "layout", layout(900));
  expect(screen.getByTestId("field")).not.toHaveStyle({ flexDirection: "row" });
  await view.rerender(<Field testID="field" label="Company" labelPlacement="side"><Probe /></Field>);
  expect(screen.getByTestId("field")).toHaveStyle({ flexDirection: "row" });
});

test("a grid takes as many columns as fit its own width, and a span takes the row", async () => {
  expect(columnsThatFit(320, 240, 16, 2)).toBe(1);
  expect(columnsThatFit(496, 240, 16, 2)).toBe(2);
  expect(columnsThatFit(1200, 240, 16, 2)).toBe(2);
  expect(columnsThatFit(1200, 240, 16, 4)).toBe(4);
  await render(
    <FieldGrid testID="grid">
      <FieldSpan><Text testID="street">Street</Text></FieldSpan>
      <Text testID="city">City</Text>
      <Text testID="code">Postcode</Text>
    </FieldGrid>,
  );
  const cell = (id: string) => screen.getByTestId("grid").children[["street", "city", "code"].indexOf(id)] as ReturnType<typeof screen.getByTestId>;
  expect(cell("city")).toHaveStyle({ width: "100%" });
  await fireEvent(screen.getByTestId("grid"), "layout", layout(616));
  expect(cell("city")).toHaveStyle({ width: 300 });
  expect(cell("code")).toHaveStyle({ width: 300 });
  expect(cell("street")).toHaveStyle({ width: "100%" });
  await fireEvent(screen.getByTestId("grid"), "layout", layout(358));
  expect(cell("city")).toHaveStyle({ width: "100%" });
});
