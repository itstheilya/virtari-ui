import { fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { Button } from "@virtari-packages/native-button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogTitle } from "../src";

const Example = ({ onAction, onCancel, onOpenChange }: { onAction?: () => void; onCancel?: () => void; onOpenChange?: (open: boolean) => void }) => (
  <AlertDialog defaultOpen onOpenChange={onOpenChange}>
    <AlertDialogContent testID="alert">
      <AlertDialogTitle>Delete board?</AlertDialogTitle>
      <AlertDialogFooter>
        <AlertDialogCancel asChild onPress={onCancel}><Button>Keep</Button></AlertDialogCancel>
        <AlertDialogAction onPress={onAction}>Delete</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

test("is an alert dialog, and the action runs once before it closes", async () => {
  const onAction = jest.fn();
  await render(<Example onAction={onAction} />);
  expect(screen.getByTestId("alert").props.role).toBe("alertdialog");
  await fireEvent.press(screen.getByRole("button", { name: "Delete" }));
  expect(onAction).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByText("Delete board?")).toBeNull());
});

test("cancel closes without running the action, on a button of your own too", async () => {
  const onAction = jest.fn(), onCancel = jest.fn(), onOpenChange = jest.fn();
  await render(<Example onAction={onAction} onCancel={onCancel} onOpenChange={onOpenChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Keep" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onAction).not.toHaveBeenCalled();
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
