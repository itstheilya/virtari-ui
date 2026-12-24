import { render, screen } from "@virtari-packages/native-test";
import { Separator } from "../src";

test("has a role only when it means something", async () => {
  await render(<><Separator testID="line" /><Separator testID="section" decorative={false} /></>);
  expect(screen.getByTestId("line").props.role).toBeUndefined();
  expect(screen.getByTestId("section").props.role).toBe("separator");
});

test("shows its label and forwards props", async () => {
  await render(<Separator testID="or" label="or" />);
  expect(screen.getByTestId("or")).toBeTruthy();
  expect(screen.getByText("or")).toBeTruthy();
});
