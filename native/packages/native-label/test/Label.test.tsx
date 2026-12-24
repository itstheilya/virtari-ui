import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Label, LabelScope, useLabelTarget } from "../src";

function Control({ focus }: { focus: () => void }) {
  useLabelTarget(focus);
  return null;
}

test("is named by its words, without the required marker", async () => {
  await render(<Label required>Email</Label>);
  expect(screen.getByLabelText("Email")).toBeTruthy();
  expect(screen.getByText("*", { exact: false, includeHiddenElements: true })).toBeTruthy();
});

test("a press focuses the control in the same scope", async () => {
  const focus = jest.fn();
  await render(<LabelScope><Label>Email</Label><Control focus={focus} /></LabelScope>);
  await fireEvent.press(screen.getByLabelText("Email"));
  expect(focus).toHaveBeenCalledTimes(1);
});

test("a disabled label does not focus anything, and its own onPress wins", async () => {
  const focus = jest.fn();
  const own = jest.fn();
  await render(
    <LabelScope>
      <Label disabled>Off</Label>
      <Label onPress={own}>Own</Label>
      <Control focus={focus} />
    </LabelScope>,
  );
  expect(screen.getByLabelText("Off").props.onPress).toBeUndefined();
  await fireEvent.press(screen.getByLabelText("Own"));
  expect(own).toHaveBeenCalledTimes(1);
  expect(focus).not.toHaveBeenCalled();
});
