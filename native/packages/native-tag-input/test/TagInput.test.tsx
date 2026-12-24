import { AccessibilityInfo } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { FieldContext } from "@virtari-packages/native-core";
import { TagInput } from "../src";

const input = () => screen.getByLabelText("Topics");

test("adds on return and on a delimiter from a soft keyboard, Persian comma included", async () => {
  const onChange = jest.fn();
  await render(<TagInput accessibilityLabel="Topics" onChange={onChange} />);
  await fireEvent.changeText(input(), " one ");
  await fireEvent(input(), "submitEditing");
  await fireEvent.changeText(input(), "two");
  await fireEvent.changeText(input(), "two،");
  expect(onChange.mock.calls).toEqual([[["one"]], [["one", "two"]]]);
  expect(input().props.value).toBe("");
});

test("adds a pasted list in one change, and leftover text on blur", async () => {
  const onChange = jest.fn();
  await render(<TagInput accessibilityLabel="Topics" onChange={onChange} />);
  await fireEvent.changeText(input(), "a, b, c");
  expect(onChange.mock.calls).toEqual([[["a", "b", "c"]]]);
  await fireEvent.changeText(input(), "d");
  await fireEvent(input(), "blur");
  expect(onChange).toHaveBeenLastCalledWith(["a", "b", "c", "d"]);
});

test("a refused tag stays in the field, is reported and is spoken", async () => {
  const onInvalidTag = jest.fn(), onChange = jest.fn();
  const say = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  await render(<TagInput accessibilityLabel="Topics" defaultValue={["one"]} maxTags={2} validate={(tag) => tag !== "bad" || "Not that one"} onInvalidTag={onInvalidTag} onChange={onChange} />);
  for (const text of ["bad", "one"]) {
    await fireEvent.changeText(input(), text);
    await fireEvent(input(), "submitEditing");
    expect(input().props.value).toBe(text);
  }
  await fireEvent.changeText(input(), "two");
  await fireEvent(input(), "submitEditing");
  await fireEvent.changeText(input(), "three");
  await fireEvent(input(), "submitEditing");
  expect(onInvalidTag.mock.calls).toEqual([["bad", "invalid", "Not that one"], ["one", "duplicate", undefined], ["three", "limit", undefined]]);
  expect(say).toHaveBeenCalledWith("Not that one");
  expect(onChange).toHaveBeenCalledTimes(1);
});

test("removes with its button, and with backspace only when nothing is typed", async () => {
  const onChange = jest.fn();
  await render(<TagInput accessibilityLabel="Topics" defaultValue={["one", "two", "three"]} onChange={onChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Remove one" }));
  await fireEvent.changeText(input(), "x");
  await fireEvent(input(), "keyPress", { nativeEvent: { key: "Backspace" } });
  await fireEvent.changeText(input(), "");
  await fireEvent(input(), "keyPress", { nativeEvent: { key: "Backspace" } });
  expect(onChange.mock.calls).toEqual([[["two", "three"]], [["two"]]]);
});

test("read-only from its field shows tags without a way to change them", async () => {
  await render(<FieldContext.Provider value={{ label: "Topics", readOnly: true }}><TagInput defaultValue={["one"]} /></FieldContext.Provider>);
  expect(screen.getByText("one")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});
