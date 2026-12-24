import { createRef, type Ref } from "react";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { mergeRefs } from "@virtari-packages/native-utils";
import { Input } from "@virtari-packages/native-input";
import { Textarea } from "@virtari-packages/native-textarea";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, useLocalForm, type FormMethods } from "../src";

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
