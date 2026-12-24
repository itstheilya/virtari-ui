import { useState } from "react";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { FieldContext } from "@virtari-packages/native-core";
import { OtpInput } from "../src";

const input = () => screen.getByLabelText("Code");

test("is one text field that autofill can fill", async () => {
  await render(<OtpInput label="Code" />);
  expect(input().props).toMatchObject({ textContentType: "oneTimeCode", autoComplete: "one-time-code", keyboardType: "number-pad", editable: true });
});

test("takes the code out of a pasted message, in Persian digits too", async () => {
  const onChange = jest.fn(), onComplete = jest.fn();
  await render(<OtpInput label="Code" onChange={onChange} onComplete={onComplete} />);
  await fireEvent.changeText(input(), "Your code: ۱۲۳-456");
  expect(onChange).toHaveBeenCalledWith("123456");
  expect(onComplete).toHaveBeenCalledWith("123456");
});

test("completes once per filled code", async () => {
  const onComplete = jest.fn();
  await render(<OtpInput label="Code" length={4} onComplete={onComplete} />);
  await fireEvent.changeText(input(), "1234");
  await fireEvent.changeText(input(), "12345");
  expect(onComplete).toHaveBeenCalledTimes(1);
  await fireEvent.changeText(input(), "123");
  await fireEvent.changeText(input(), "1234");
  expect(onComplete).toHaveBeenCalledTimes(2);
});

test("a cleared controlled code can be completed again with the same digits", async () => {
  const onComplete = jest.fn();
  function Form() {
    const [code, setCode] = useState("");
    return <OtpInput label="Code" length={4} value={code} onChange={setCode} onComplete={(done) => { onComplete(done); setCode(""); }} />;
  }
  await render(<Form />);
  await fireEvent.changeText(input(), "1234");
  await fireEvent.changeText(input(), "1234");
  expect(onComplete).toHaveBeenCalledTimes(2);
});

test("mask hides the characters from everyone", async () => {
  await render(<OtpInput label="Code" length={4} mask defaultValue="1234" />);
  expect(screen.queryByText("1", { includeHiddenElements: true })).toBeNull();
  expect(input().props.secureTextEntry).toBe(true);
});

test("takes label, error and disabled from its field", async () => {
  await render(<FieldContext.Provider value={{ label: "Code", description: "Wrong code", invalid: true, disabled: true }}><OtpInput /></FieldContext.Provider>);
  expect(input().props).toMatchObject({ accessibilityHint: "Wrong code", editable: false });
});
