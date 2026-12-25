import { View } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Pressable } from "../src";

const layout = (width: number, height: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height } } });

test("a control that is already finger-sized renders once: its measured box changes nothing it draws", async () => {
  let renders = 0;
  await render(<Pressable testID="row" accessibilityRole="button">{() => { renders += 1; return <View />; }}</Pressable>);
  const mounted = renders;
  await fireEvent(screen.getByTestId("row"), "layout", layout(320, 48));
  expect(renders - mounted).toBe(0);
  expect(screen.getByTestId("row").props.hitSlop ?? { left: 0, right: 0, top: 0, bottom: 0 }).toEqual({ left: 0, right: 0, top: 0, bottom: 0 });
});

test("a small control gets the slack that makes its target 44 points", async () => {
  await render(<Pressable testID="dot" accessibilityRole="button"><View /></Pressable>);
  await fireEvent(screen.getByTestId("dot"), "layout", layout(20, 30));
  expect(screen.getByTestId("dot").props.hitSlop).toEqual({ left: 12, right: 12, top: 7, bottom: 7 });
  await fireEvent(screen.getByTestId("dot"), "layout", layout(44, 30));
  expect(screen.getByTestId("dot").props.hitSlop).toEqual({ left: 0, right: 0, top: 7, bottom: 7 });
});

test("hitSlop from the caller wins, and the caller's onLayout still runs", async () => {
  const onLayout = jest.fn();
  await render(<Pressable testID="own" hitSlop={4} onLayout={onLayout}><View /></Pressable>);
  await fireEvent(screen.getByTestId("own"), "layout", layout(20, 20));
  expect(screen.getByTestId("own").props.hitSlop).toBe(4);
  expect(onLayout).toHaveBeenCalledTimes(1);
});
