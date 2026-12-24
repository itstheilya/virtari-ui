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
