import { View } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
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

type Node = { type?: string; children?: (Node | string)[] | null } | string | null;
const count = (node: Node | Node[]): number => Array.isArray(node)
  ? node.reduce((sum: number, child) => sum + count(child), 0)
  : !node || typeof node === "string" ? 0 : 1 + count((node.children ?? []) as Node[]);
const types = (node: Node | Node[]): string[] => Array.isArray(node)
  ? node.flatMap(types)
  : !node || typeof node === "string" ? [] : [node.type ?? "", ...types((node.children ?? []) as Node[])];
const touch = (pageX: number, pageY: number) => ({ nativeEvent: { locationX: pageX, locationY: pageY, pageX, pageY } });

test("the press light is two plain views, mounted by the first press in the render that press causes", async () => {
  let renders = 0;
  await render(<Pressable testID="lit" accessibilityRole="button" scale="control" light radius={8}>{() => { renders += 1; return <View />; }}</Pressable>, { motion: "full" });
  const rest = count(screen.toJSON() as Node);
  await fireEvent(screen.getByTestId("lit"), "layout", layout(120, 44));
  const before = renders;
  await fireEvent(screen.getByTestId("lit"), "pressIn", touch(30, 20));
  expect(renders - before).toBe(1);
  expect(count(screen.toJSON() as Node) - rest).toBe(2);
  expect(types(screen.toJSON() as Node).some((type) => /svg/i.test(type))).toBe(false);
  await fireEvent(screen.getByTestId("lit"), "pressOut", touch(30, 20));
  await fireEvent(screen.getByTestId("lit"), "pressIn", touch(60, 20));
  expect(count(screen.toJSON() as Node) - rest).toBe(2);
});

test("a control that asks for no motion mounts no light and hears no moves", async () => {
  await render(<Pressable testID="row" accessibilityRole="button"><View /></Pressable>, { motion: "full" });
  const rest = count(screen.toJSON() as Node);
  await fireEvent(screen.getByTestId("row"), "pressIn", touch(10, 10));
  expect(count(screen.toJSON() as Node)).toBe(rest);
  expect(screen.getByTestId("row").props.onTouchMove).toBeUndefined();
});

test("`under` is drawn first, beneath the light and the content", async () => {
  await render(<Pressable testID="p" accessibilityRole="button" light under={<View testID="under" />}><View testID="content" /></Pressable>, { motion: "full" });
  await fireEvent(screen.getByTestId("p"), "pressIn", touch(10, 10));
  const children = (screen.getByTestId("p").children as { props: { testID?: string } }[]).map((child) => child.props.testID);
  expect(children[0]).toBe("under");
  expect(children[children.length - 1]).toBe("content");
  expect(children).toHaveLength(3);
});

test("a touch on a control that moves shows after 40 ms, and one a scroll view takes before that never shows", async () => {
  jest.useFakeTimers();
  try {
    const onPressIn = jest.fn(), onStill = jest.fn();
    await render(<><Pressable testID="moves" scale="control" onPressIn={onPressIn}><View /></Pressable><Pressable testID="still" onPressIn={onStill}><View /></Pressable></>);
    const event = { nativeEvent: { pageX: 5, pageY: 5, locationX: 5, locationY: 5, touches: [], changedTouches: [], timestamp: 0 }, currentTarget: 1, persist() {} };
    const host = (id: string) => screen.getByTestId(id).props as Record<string, (event: unknown) => void>;
    await act(async () => { host("still").onResponderGrant!(event); });
    expect(onStill).toHaveBeenCalledTimes(1);
    await act(async () => { host("moves").onResponderGrant!(event); jest.advanceTimersByTime(30); });
    expect(onPressIn).not.toHaveBeenCalled();
    await act(async () => { host("moves").onResponderTerminate!(event); jest.advanceTimersByTime(300); });
    expect(onPressIn).not.toHaveBeenCalled();
    await act(async () => { host("moves").onResponderGrant!(event); jest.advanceTimersByTime(45); });
    expect(onPressIn).toHaveBeenCalledTimes(1);
  } finally { jest.useRealTimers(); }
});
