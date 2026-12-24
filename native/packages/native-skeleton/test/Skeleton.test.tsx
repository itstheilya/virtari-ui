import { Text } from "react-native";
import { act, render, screen } from "@virtari-packages/native-test";
import { Skeleton, SkeletonSwap } from "../src";

const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 400)); });

test("is hidden from readers", async () => {
  await render(<Skeleton testID="line" />);
  expect(screen.queryByTestId("line")).toBeNull();
  expect(screen.getByTestId("line", { includeHiddenElements: true })).toBeTruthy();
});

test("swaps to the content, clears the placeholder and stops being busy", async () => {
  const at = (loading: boolean) => <SkeletonSwap testID="region" loading={loading} placeholder={<Text>shape</Text>}><Text>Aria</Text></SkeletonSwap>;
  const view = await render(at(true));
  expect(screen.queryByText("Aria")).toBeNull();
  expect(screen.getByTestId("region").props["aria-busy"]).toBe(true);
  await view.rerender(at(false));
  expect(screen.getByText("Aria")).toBeTruthy();
  await settle();
  expect(screen.queryByText("shape", { includeHiddenElements: true })).toBeNull();
  expect(screen.getByTestId("region").props["aria-busy"]).toBe(false);
});
