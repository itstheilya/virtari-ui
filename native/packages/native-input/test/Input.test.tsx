import { createRef } from "react";
import { Field } from "@virtari-packages/native-fieldset";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { Input, InputAddon, InputField, InputGroup, PasswordInput, PasswordInputField, analyzePasswordStrength } from "../src";

test("types, and never edits under 16 points on touch", async () => {
  const onChangeText = jest.fn();
  await render(<Input size="xs" placeholder="Name" onChangeText={onChangeText} />);
  const input = screen.getByPlaceholderText("Name");
  await fireEvent.changeText(input, "Ada");
  expect(onChangeText).toHaveBeenCalledWith("Ada");
  expect(input).toHaveStyle({ fontSize: 16 });
});

test("type sets keyboard and autofill, and props given by hand win", async () => {
  await render(<Input type="email" autoComplete="off" placeholder="Email" />);
  const { props } = screen.getByPlaceholderText("Email");
  expect(props).toMatchObject({ inputMode: "email", autoCapitalize: "none", autoCorrect: false, textContentType: "emailAddress", autoComplete: "off" });
});

test("reads its field, and its own props win", async () => {
  await render(
    <Field label="Email" description="Work address" error="Enter a valid email." disabled>
      <Input testID="a" />
      <Input testID="b" accessibilityLabel="Other" disabled={false} />
    </Field>,
  );
  const a = screen.getByTestId("a");
  expect(a.props).toMatchObject({ accessibilityLabel: "Email", accessibilityHint: "Enter a valid email. Work address", editable: false });
  expect(a.props.accessibilityState).toMatchObject({ disabled: true });
  expect(screen.getByTestId("b").props).toMatchObject({ accessibilityLabel: "Other", editable: true });
});

test("disabled and read-only cannot be edited", async () => {
  await render(<><Input testID="off" disabled /><Input testID="ro" readOnly defaultValue="fixed" /></>);
  expect(screen.getByTestId("off").props.editable).toBe(false);
  expect(screen.getByTestId("ro").props).toMatchObject({ editable: true, readOnly: true });
});

test("the clear button appears with text, empties the field and keeps focus", async () => {
  const onChangeText = jest.fn();
  const ref = createRef<TextInputRef>();
  await render(<InputField ref={ref} testID="search" label="Search" clearable clearLabel="Clear search" onChangeText={onChangeText} showCounter maxLength={20} />);
  expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  expect(screen.getByText("0/20")).toBeTruthy();
  await fireEvent.changeText(screen.getByTestId("search"), "tabs");
  expect(screen.getByText("4/20")).toBeTruthy();
  const focus = jest.spyOn(ref.current!, "focus");
  await fireEvent.press(screen.getByRole("button", { name: "Clear search" }));
  expect(onChangeText).toHaveBeenLastCalledWith("");
  expect(focus).toHaveBeenCalled();
  expect(screen.getByText("0/20")).toBeTruthy();
});

test("an addon shares the frame and the input keeps its name", async () => {
  await render(<InputGroup><InputAddon>https://</InputAddon><Input accessibilityLabel="Site" /></InputGroup>);
  expect(screen.getByText("https://")).toBeTruthy();
  expect(screen.getByLabelText("Site")).toBeTruthy();
});

test("the eye shows and hides the password, and says what a press will do", async () => {
  const onRevealedChange = jest.fn();
  await render(<PasswordInput placeholder="Password" showStrengthMeter={false} onRevealedChange={onRevealedChange} showPasswordLabel="Show" hidePasswordLabel="Hide" />);
  const input = screen.getByPlaceholderText("Password");
  expect(input.props).toMatchObject({ secureTextEntry: true, autoComplete: "current-password" });
  await fireEvent.press(screen.getByRole("button", { name: "Show" }));
  expect(onRevealedChange).toHaveBeenCalledWith(true);
  expect(screen.getByPlaceholderText("Password").props.secureTextEntry).toBe(false);
  expect(screen.getByRole("button", { name: "Hide" })).toBeTruthy();
});

test("the meter follows what is typed and reports it", async () => {
  const onStrengthChange = jest.fn();
  await render(<PasswordInputField testID="new" label="New password" showRequirements onStrengthChange={onStrengthChange} metLabel="done" unmetLabel="to do" />);
  expect(screen.getByTestId("new").props.autoComplete).toBe("new-password");
  expect(screen.getByRole("progressbar", { name: "Password strength" }).props.accessibilityValue).toMatchObject({ now: 0 });
  expect(screen.getByLabelText("At least 12 characters, to do")).toBeTruthy();
  await fireEvent.changeText(screen.getByTestId("new"), "correct-Horse-7-battery");
  const strong = analyzePasswordStrength("correct-Horse-7-battery", { standard: "standard" });
  expect(onStrengthChange).toHaveBeenLastCalledWith(strong);
  expect(screen.getByRole("progressbar").props.accessibilityValue).toMatchObject({ now: strong.percent, text: strong.label });
  expect(screen.getByLabelText("At least 12 characters, done")).toBeTruthy();
});
