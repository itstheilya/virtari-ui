import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Stepper, StepperStep, travelDelays, type StepperProps } from "../src";

function Example(props: Partial<StepperProps>) {
  return (
    <Stepper activeStep={1} {...props}>
      <StepperStep label="Cart" />
      <StepperStep label="Shipping" description="Where it goes" />
      <StepperStep label="Payment" />
    </Stepper>
  );
}

test("each step says its label, its status and its description", async () => {
  await render(<Example />);
  expect(screen.getByLabelText("Progress steps").props.role).toBe("list");
  expect(screen.getByLabelText("Cart, Completed")).toBeTruthy();
  expect(screen.getByLabelText("Shipping, Current, Where it goes")).toBeTruthy();
  expect(screen.getByLabelText("Payment, Not started")).toBeTruthy();
});

test("status moves with activeStep, and the words can be replaced", async () => {
  const view = await render(<Example statusLabels={{ complete: "Done" }} />);
  await view.rerender(<Example activeStep={2} statusLabels={{ complete: "Done" }} />);
  expect(screen.getByLabelText("Shipping, Done, Where it goes")).toBeTruthy();
  expect(screen.getByLabelText("Payment, Current")).toBeTruthy();
});

test("a step can be marked as an error, and numbers show for steps not yet done", async () => {
  await render(
    <Stepper activeStep={1}>
      <StepperStep label="Cart" />
      <StepperStep label="Shipping" status="error" />
      <StepperStep label="Payment" />
    </Stepper>,
  );
  expect(screen.getByLabelText("Shipping, Error")).toBeTruthy();
  expect(screen.getByText("3", { includeHiddenElements: true })).toBeTruthy();
  // A completed or failed step shows an icon in place of its number.
  expect(screen.queryByText("1", { includeHiddenElements: true })).toBeNull();
  expect(screen.queryByText("2", { includeHiddenElements: true })).toBeNull();
});

test.each(["default", "soft", "outlined", "minimal", "cards"] as const)("%s renders in both orientations", async (variant) => {
  for (const orientation of ["horizontal", "vertical"] as const) {
    const view = await render(<Example variant={variant} orientation={orientation} line="dashed" tone="success" />);
    expect(screen.getByLabelText("Cart, Completed")).toBeTruthy();
    await view.unmount();
  }
});

test("progress crosses the steps in order and never takes longer than 360 ms", () => {
  expect(travelDelays(0, 0, 2)).toEqual({ line: 0, step: 0 });
  expect(travelDelays(1, 0, 2)).toEqual({ line: 140, step: 140 });
  expect(travelDelays(2, 0, 2)).toEqual({ line: 280, step: 280 });
  expect(travelDelays(3, 0, 2)).toBeNull();
  expect(travelDelays(9, 0, 9)!.step).toBeCloseTo(360);
  expect(travelDelays(1, 2, 0)).toEqual({ line: 0, step: 70 });
});

test("a horizontal stepper narrower than collapseAt runs down the screen", async () => {
  await render(<Example collapseAt={480} />);
  const list = () => screen.getByLabelText("Progress steps");
  const direction = () => StyleSheet.flatten(list().props.style).flexDirection;
  // The test window is 750 points wide, so it starts across.
  expect(direction()).toBe("row");
  await fireEvent(list(), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 80 } } });
  expect(direction()).toBeUndefined();
  await fireEvent(list(), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 900, height: 80 } } });
  expect(direction()).toBe("row");
});
