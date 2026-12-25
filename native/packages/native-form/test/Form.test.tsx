import { createRef, type Ref } from "react";
import { AccessibilityInfo, View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { Field } from "@virtari-packages/native-fieldset";
import type { TextInputRef, ViewRef } from "@virtari-packages/native-utils";
import { mergeRefs } from "@virtari-packages/native-utils";
import { Input } from "@virtari-packages/native-input";
import { Textarea } from "@virtari-packages/native-textarea";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, FormScrollContext, FormScrollView, offsetToReveal, useFormSubmit, useLocalForm,
  type FormMethods,
} from "../src";

function Signup({ onSave, refs }: { onSave: (values: { email: string; name: string }) => void; refs?: Record<string, Ref<TextInputRef>> }) {
  const form = useLocalForm({
    defaultValues: { email: "", name: "" },
    validate: (values) => ({ email: values.email.includes("@") ? undefined : "Enter a valid email.", name: values.name ? undefined : "Enter your name." }),
  });
  const text = (name: "email" | "name", label: string) => (
    <FormField
      name={name}
      render={({ field }) => (
        <FormItem required>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input testID={name} value={field.value as string} onChangeText={field.onChange} onBlur={field.onBlur} ref={mergeRefs<TextInputRef>(field.ref, refs?.[name])} />
          </FormControl>
          <FormDescription>Shown on your profile.</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
  return (
    <Form {...form} onSubmit={form.handleSubmit(onSave)}>
      {text("email", "Email")}
      {text("name", "Name")}
    </Form>
  );
}

const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 120)); });

test("the return key moves to the next field and submits from the last", async () => {
  const onSubmit = jest.fn();
  const notesRef = createRef<TextInputRef>();
  await render(
    <Form onSubmit={onSubmit}>
      <Input testID="one" />
      <Input testID="off" disabled />
      <Textarea testID="notes" ref={notesRef} />
      <Input testID="two" />
    </Form>,
  );
  const [one, notes, two] = [screen.getByTestId("one"), screen.getByTestId("notes"), screen.getByTestId("two")];
  expect(one.props).toMatchObject({ enterKeyHint: "next", submitBehavior: "submit" });
  expect(two.props.enterKeyHint).toBe("done");
  expect(notes.props.enterKeyHint).toBeUndefined();

  // The test renderer shares one focus mock between inputs, so who was focused is read from its contexts.
  const focus = jest.spyOn(notesRef.current!, "focus").mockClear();
  await fireEvent(one, "submitEditing");
  expect(focus.mock.contexts).toEqual([notesRef.current]);
  expect(onSubmit).not.toHaveBeenCalled();
  await fireEvent(two, "submitEditing");
  expect(onSubmit).toHaveBeenCalledTimes(1);
  await settle();
});

test("a field's label, description and error reach the control", async () => {
  const onSave = jest.fn();
  await render(<Signup onSave={onSave} />);
  expect(screen.getByTestId("email").props).toMatchObject({ accessibilityLabel: "Email", accessibilityHint: "Shown on your profile. required" });
  expect(screen.getByTestId("email").props.accessibilityLabelledBy).toBe(screen.getByText(/^Email/).props.nativeID);

  await fireEvent.changeText(screen.getByTestId("email"), "ada");
  await fireEvent(screen.getByTestId("name"), "submitEditing");
  await settle();
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByText("Enter a valid email.")).toBeTruthy();
  expect(screen.getByTestId("email").props.accessibilityHint).toBe("Enter a valid email. Shown on your profile. required");

  await fireEvent.changeText(screen.getByTestId("email"), "ada@example.com");
  expect(screen.queryByText("Enter a valid email.", { includeHiddenElements: false })).toBeNull();
  await fireEvent.changeText(screen.getByTestId("name"), "Ada");
  await fireEvent(screen.getByTestId("name"), "submitEditing");
  await settle();
  expect(onSave).toHaveBeenCalledWith({ email: "ada@example.com", name: "Ada" });
});

test("a failed submit focuses the first invalid field", async () => {
  const refs = { email: createRef<TextInputRef>(), name: createRef<TextInputRef>() };
  await render(<Signup onSave={jest.fn()} refs={refs} />);
  await fireEvent.changeText(screen.getByTestId("email"), "ada@example.com");
  const focus = jest.spyOn(refs.name.current!, "focus").mockClear();
  await fireEvent(screen.getByTestId("name"), "submitEditing");
  await settle();
  expect(focus.mock.contexts.length).toBeGreaterThan(0);
  expect(focus.mock.contexts.every((input) => input === refs.name.current)).toBe(true);
});

test("takes a form library's methods by shape", async () => {
  // What react-hook-form's register, watch and getFieldState look like from outside.
  const changes: unknown[] = [];
  let element: { focus(): void } | null = null;
  const methods: FormMethods = {
    register: (name: string) => ({ name, onChange: (event: unknown) => changes.push(event), onBlur: () => undefined, ref: (instance: { focus(): void } | null) => { element = instance; } }),
    watch: () => "held",
    getFieldState: () => ({ invalid: true, isDirty: false, isTouched: true, error: { type: "required", message: "Needed" } }),
    formState: { errors: {}, submitCount: 0 },
  };
  const cityRef = createRef<TextInputRef>();
  await render(
    <Form {...methods}>
      <FormField name="city" render={({ field, fieldState }) => (
        <FormItem>
          <FormLabel>City</FormLabel>
          <FormControl><Input testID="city" value={field.value as string} onChangeText={field.onChange} ref={mergeRefs<TextInputRef>(field.ref, cityRef)} placeholder={fieldState.isTouched ? "touched" : ""} /></FormControl>
          <FormMessage />
        </FormItem>
      )} />
    </Form>,
  );
  const city = screen.getByTestId("city");
  expect(city.props).toMatchObject({ value: "held", placeholder: "touched", accessibilityHint: "Needed" });
  expect(screen.getByText("Needed")).toBeTruthy();
  await fireEvent.changeText(city, "Oslo");
  expect(changes).toEqual([{ target: { name: "city", value: "Oslo" }, type: "change" }]);
  const focus = jest.spyOn(cityRef.current!, "focus").mockClear();
  element!.focus();
  expect(focus.mock.contexts).toEqual([cityRef.current]);
});

test("a failed submit brings the first invalid field into view, text field or not, and says a repeated error again", async () => {
  const reveal = jest.fn();
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
  announce.mockClear();
  const emailRef = createRef<TextInputRef>();
  function Screen() {
    const submit = useFormSubmit();
    return (
      <>
        <Field testID="terms" label="Terms" error="Accept the terms."><View testID="box" /></Field>
        <Field testID="mail" label="Email" error="Enter a valid email."><Input testID="email" ref={emailRef} /></Field>
        <Button onPress={submit}>Send</Button>
      </>
    );
  }
  await render(<FormScrollContext.Provider value={{ reveal }}><Form onSubmit={() => undefined}><Screen /></Form></FormScrollContext.Provider>);
  const focus = jest.spyOn(emailRef.current!, "focus").mockClear();
  await fireEvent.press(screen.getByRole("button", { name: "Send" }));
  await settle();
  // The checkbox-like field comes first, so it is shown and the later text field is left alone.
  expect(reveal).toHaveBeenCalledTimes(1);
  expect(focus.mock.contexts).toEqual([]);
  expect(announce).not.toHaveBeenCalled();
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 450)); });
  await fireEvent.press(screen.getByRole("button", { name: "Send" }));
  await settle();
  expect(announce).toHaveBeenCalledWith("Terms. Accept the terms.");
});

test("an invalid text field is focused and shown together with its field", async () => {
  const reveal = jest.fn();
  const ref = createRef<TextInputRef>();
  const root = createRef<ViewRef>();
  await render(
    <FormScrollContext.Provider value={{ reveal }}>
      <Form onSubmit={() => undefined}>
        <Field ref={root} label="Email" error="Enter a valid email."><Input testID="email" ref={ref} /></Field>
      </Form>
    </FormScrollContext.Provider>,
  );
  const focus = jest.spyOn(ref.current!, "focus").mockClear();
  await fireEvent(screen.getByTestId("email"), "submitEditing");
  await settle();
  expect(focus.mock.contexts).toEqual([ref.current]);
  expect(reveal).toHaveBeenLastCalledWith(root.current);
});

test("where to scroll for a field", () => {
  // Above the window, below it, inside it, and taller than it.
  expect(offsetToReveal(40, 120, 200, 400)).toBe(40);
  expect(offsetToReveal(700, 780, 200, 400)).toBe(380);
  expect(offsetToReveal(300, 380, 200, 400)).toBeNull();
  expect(offsetToReveal(300, 900, 200, 400)).toBe(300);
});

test("the form scroller lets presses land with the keyboard up and offers itself to the form", async () => {
  await render(<Form><FormScrollView testID="scroll"><Input testID="one" /></FormScrollView></Form>);
  expect(screen.getByTestId("scroll").props).toMatchObject({ keyboardShouldPersistTaps: "handled", automaticallyAdjustKeyboardInsets: true });
});

test("a form item puts its label beside the control when asked, by its own width", async () => {
  const form = { getFieldState: () => ({ invalid: false, isDirty: false, isTouched: false }), formState: {} };
  await render(
    <Form {...form}>
      <FormField name="city" render={() => (
        <FormItem testID="item" labelPlacement="auto">
          <FormLabel>City</FormLabel>
          <FormControl><Input testID="city" /></FormControl>
          <FormMessage />
        </FormItem>
      )} />
    </Form>,
  );
  const input = screen.getByTestId("city");
  expect(screen.getByTestId("item")).not.toHaveStyle({ flexDirection: "row" });
  await fireEvent(screen.getByTestId("item"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 700, height: 80 } } });
  expect(screen.getByTestId("item")).toHaveStyle({ flexDirection: "row" });
  expect(screen.getByTestId("city")).toBe(input);
});
