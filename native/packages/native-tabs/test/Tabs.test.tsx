import { StyleSheet, View } from "react-native";
import { tonalSurfaces, type GlassLayerProps, type GlassLensProps, type SurfaceMode } from "@virtari-packages/native-core";
import { Text } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Tabs, TabsContent, TabsList, TabsPanels, TabsTrigger, type TabsListProps } from "../src";

function Example({ onValueChange, value, list }: { onValueChange?: (value: string) => void; value?: string; list?: TabsListProps }) {
  return (
    <Tabs defaultValue={value === undefined ? "a" : undefined} value={value} onValueChange={onValueChange}>
      <TabsList accessibilityLabel="Sections" {...list}>
        <TabsTrigger value="a">Alpha</TabsTrigger>
        <TabsTrigger value="b">Beta</TabsTrigger>
        <TabsTrigger value="c" disabled>Gamma</TabsTrigger>
      </TabsList>
      <TabsContent value="a"><Text>Alpha panel</Text></TabsContent>
      <TabsContent value="b"><Text>Beta panel</Text></TabsContent>
      <TabsContent value="c"><Text>Gamma panel</Text></TabsContent>
    </Tabs>
  );
}

test("a press selects the tab, says so, and swaps the panel", async () => {
  const onValueChange = jest.fn();
  await render(<Example onValueChange={onValueChange} />);
  expect(screen.getByLabelText("Sections").props.accessibilityRole).toBe("tablist");
  expect(screen.getByRole("tab", { name: "Alpha", selected: true })).toBeTruthy();
  expect(screen.getByText("Alpha panel")).toBeTruthy();

  await fireEvent.press(screen.getByRole("tab", { name: "Beta" }));
  expect(onValueChange).toHaveBeenCalledWith("b");
  expect(screen.getByRole("tab", { name: "Beta", selected: true })).toBeTruthy();
  expect(screen.getByRole("tab", { name: "Alpha", selected: false })).toBeTruthy();
  expect(screen.getByText("Beta panel")).toBeTruthy();
  expect(screen.queryByText("Alpha panel")).toBeNull();
});

test("a controlled Tabs asks and does not change by itself", async () => {
  const onValueChange = jest.fn();
  await render(<Example value="a" onValueChange={onValueChange} />);
  await fireEvent.press(screen.getByRole("tab", { name: "Beta" }));
  expect(onValueChange).toHaveBeenCalledWith("b");
  expect(screen.getByRole("tab", { name: "Alpha", selected: true })).toBeTruthy();
});

test("a disabled tab cannot be selected", async () => {
  const onValueChange = jest.fn();
  await render(<Example onValueChange={onValueChange} />);
  await fireEvent.press(screen.getByRole("tab", { name: "Gamma", disabled: true }));
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.queryByText("Gamma panel")).toBeNull();
});

test.each(["underline", "line", "pills", "segmented", "boxed", "bordered", "solid", "soft", "ghost"] as const)("%s selects in both orientations", async (variant) => {
  for (const orientation of ["horizontal", "vertical"] as const) {
    const view = await render(
      <Tabs defaultValue="a" orientation={orientation}>
        <TabsList variant={variant}><TabsTrigger value="a">Alpha</TabsTrigger><TabsTrigger value="b">Beta</TabsTrigger></TabsList>
      </Tabs>,
    );
    await fireEvent.press(screen.getByRole("tab", { name: "Beta" }));
    expect(screen.getByRole("tab", { name: "Beta", selected: true })).toBeTruthy();
    await view.unmount();
  }
});

test("without a travelling indicator a press still selects", async () => {
  await render(<Example list={{ animatedIndicator: false }} />);
  await fireEvent.press(screen.getByRole("tab", { name: "Beta" }));
  expect(screen.getByRole("tab", { name: "Beta", selected: true })).toBeTruthy();
});

test("TabsPanels keeps every page mounted and hides the closed ones from assistive technology", async () => {
  await render(
    <Tabs defaultValue="a">
      <TabsList><TabsTrigger value="a">Alpha</TabsTrigger><TabsTrigger value="b">Beta</TabsTrigger><TabsTrigger value="c">Gamma</TabsTrigger></TabsList>
      <TabsPanels>
        <TabsContent value="a"><Text>Alpha panel</Text></TabsContent>
        <TabsContent value="b"><Text>Beta panel</Text></TabsContent>
        <TabsContent value="c"><Text>Gamma panel</Text></TabsContent>
      </TabsPanels>
    </Tabs>,
  );
  expect(screen.getByText("Alpha panel")).toBeTruthy();
  expect(screen.queryByText("Beta panel")).toBeNull();
  expect(screen.getByText("Beta panel", { includeHiddenElements: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("tab", { name: "Gamma" }));
  expect(screen.getByText("Gamma panel")).toBeTruthy();
  expect(screen.queryByText("Alpha panel")).toBeNull();
});

test("mountStrategy adjacent leaves far pages unmounted", async () => {
  await render(
    <Tabs defaultValue="a">
      <TabsList><TabsTrigger value="a">Alpha</TabsTrigger><TabsTrigger value="b">Beta</TabsTrigger><TabsTrigger value="c">Gamma</TabsTrigger></TabsList>
      <TabsPanels mountStrategy="adjacent">
        <TabsContent value="a"><Text>Alpha panel</Text></TabsContent>
        <TabsContent value="b"><Text>Beta panel</Text></TabsContent>
        <TabsContent value="c"><Text>Gamma panel</Text></TabsContent>
      </TabsPanels>
    </Tabs>,
  );
  expect(screen.getByText("Beta panel", { includeHiddenElements: true })).toBeTruthy();
  expect(screen.queryByText("Gamma panel", { includeHiddenElements: true })).toBeNull();
});

test("forceMount keeps a closed panel mounted and hidden", async () => {
  await render(
    <Tabs defaultValue="a">
      <TabsList><TabsTrigger value="a">Alpha</TabsTrigger><TabsTrigger value="b">Beta</TabsTrigger></TabsList>
      <TabsContent value="a"><Text>Alpha panel</Text></TabsContent>
      <TabsContent value="b" forceMount><Text>Beta panel</Text></TabsContent>
    </Tabs>,
  );
  expect(screen.queryByText("Beta panel")).toBeNull();
  expect(screen.getByText("Beta panel", { includeHiddenElements: true })).toBeTruthy();
});

/* A stand-in for the liquid glass mode: glass controls, a lens, and a navigation material that is not solid. */
const lensMode: SurfaceMode = {
  name: "liquid-glass",
  glassControls: true,
  material: ({ style }: GlassLayerProps) => <View testID="glass" style={style} />,
  lens: ({ style }: GlassLensProps) => <View testID="lens" style={style} />,
  table: (scheme, neutral) => { const table = tonalSurfaces(scheme, neutral); return { ...table, navigation: { ...table.navigation, kind: "liquid" } }; },
};
const liquid = { motion: "full", surfaceStyle: lensMode } as const;
const count = (id: string) => screen.queryAllByTestId(id, { includeHiddenElements: true }).length;

const row = (variant: TabsListProps["variant"], orientation: "horizontal" | "vertical" = "horizontal", dir?: "rtl") => (
  <Tabs defaultValue="a" orientation={orientation} dir={dir}>
    <TabsList variant={variant} testID="list"><TabsTrigger value="a">Alpha</TabsTrigger><TabsTrigger value="b">Beta</TabsTrigger></TabsList>
  </Tabs>
);

type Node = { type: string; props: { style?: unknown; contentContainerStyle?: unknown }; children?: (Node | string)[] };
/** The styles of the horizontal scroll view and of its content. */
function scroller() {
  const find = (node: Node | string): Node | null => {
    if (typeof node === "string") return null;
    if (/ScrollView/.test(node.type)) return node;
    for (const child of node.children ?? []) { const hit = find(child); if (hit) return hit; }
    return null;
  };
  const host = find(screen.toJSON() as unknown as Node)!;
  const flat = (style: unknown) => (StyleSheet.flatten(style as never) ?? {}) as Record<string, number>;
  // The test renderer keeps the content's style as a prop of the scroll view.
  return { outer: flat(host.props.style), inner: flat(host.props.contentContainerStyle) };
}

test("in a mode with glass controls the segmented track is glass, the other labels are quieter, and the selection has a lens", async () => {
  await render(row("segmented"), liquid);
  expect(count("glass")).toBe(1);
  expect(count("lens")).toBe(1);
  const ink = (name: string) => StyleSheet.flatten(screen.getByText(name).props.style).color;
  expect(ink("Beta")).not.toBe(ink("Alpha"));
  await fireEvent.press(screen.getByRole("tab", { name: "Beta" }));
  expect(screen.getByRole("tab", { name: "Beta", selected: true })).toBeTruthy();
});

test.each(["underline", "line", "boxed"] as const)("%s keeps its own indicator in that mode: no glass track and no lens", async (variant) => {
  await render(row(variant), liquid);
  expect(count("glass")).toBe(0);
  expect(count("lens")).toBe(0);
});

test.each([["horizontal", undefined], ["vertical", undefined], ["horizontal", "rtl"]] as const)("pills take the lens %s %s, and a track that is not filled stays bare", async (orientation, dir) => {
  await render(row("pills", orientation, dir), liquid);
  expect(count("glass")).toBe(0);
  expect(count("lens")).toBe(1);
});

test("the scroll view of a row with a lens is larger than the row by the room the lens needs, and takes no more space", async () => {
  await render(row("segmented"), liquid);
  const { outer, inner } = scroller();
  expect(inner.paddingTop).toBeGreaterThan(0);
  expect([outer.marginTop, outer.marginBottom, outer.marginHorizontal]).toEqual([-inner.paddingTop!, -inner.paddingBottom!, -inner.paddingHorizontal!]);
});

test("other modes and reduced motion draw no glass and no lens, and leave the scroll view as it was", async () => {
  for (const provider of [undefined, { motion: "full" } as const, { motion: "reduced", surfaceStyle: { ...lensMode, material: undefined, glassControls: false } } as const]) {
    const view = await render(row("segmented"), provider);
    expect(count("glass")).toBe(0);
    expect(count("lens")).toBe(0);
    const { outer, inner } = scroller();
    expect(outer.marginTop).toBeUndefined();
    expect(inner.paddingTop).toBeUndefined();
    await view.unmount();
  }
});
