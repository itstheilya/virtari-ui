import { useEffect } from "react";
import { AccessibilityInfo, Platform, Text, TextInput } from "react-native";
import { useFieldControl } from "@virtari-packages/native-core";
import { useLabelTarget } from "@virtari-packages/native-label";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Field, Fieldset, FieldsetDescription, FieldsetLegend } from "../src";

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
