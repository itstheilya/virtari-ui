import { Profiler } from "react";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Button } from "../src";

type Node = { children?: (Node | string)[] | null } | string | null;
const count = (node: Node | Node[]): number => Array.isArray(node)
  ? node.reduce((sum: number, child) => sum + count(child), 0)
  : !node || typeof node === "string" ? 0 : 1 + count((node.children ?? []) as Node[]);

const layout = { nativeEvent: { layout: { x: 0, y: 0, width: 120, height: 44 } } };
const touch = { nativeEvent: { locationX: 30, locationY: 20, pageX: 30, pageY: 20, touches: [], changedTouches: [] } };

// Pressable is under every control, so what a plain button costs is held to these numbers.
test("a plain button costs no more renders or views than before the liquid motion", async () => {
  let renders = 0;
  await render(<Profiler id="b" onRender={() => { renders += 1; }}><Button testID="b">Save</Button></Profiler>, { motion: "full" });
  const cost: Record<string, number> = { mountRenders: renders, restViews: count(screen.toJSON() as Node) };
  await fireEvent(screen.getByTestId("b"), "layout", layout);
  cost.layoutRenders = renders - cost.mountRenders!;
  let before = renders;
  await fireEvent(screen.getByTestId("b"), "pressIn", touch);
  cost.pressInRenders = renders - before;
  cost.heldViews = count(screen.toJSON() as Node);
  before = renders;
  await fireEvent(screen.getByTestId("b"), "pressOut", touch);
  cost.pressOutRenders = renders - before;
  cost.afterViews = count(screen.toJSON() as Node);
  // Before the liquid motion: 1, 7, 0, 1, 13, 1, 13. The light was an SVG of six views.
  expect(cost).toEqual({ mountRenders: 1, restViews: 7, layoutRenders: 0, pressInRenders: 1, heldViews: 9, pressOutRenders: 1, afterViews: 9 });
});
