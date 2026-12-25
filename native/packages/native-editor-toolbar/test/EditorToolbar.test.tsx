import { useState } from "react";
import { AccessibilityInfo, BackHandler, Platform, View } from "react-native";
import IconBold from "@tabler/icons-react-native/IconBold";
import IconPalette from "@tabler/icons-react-native/IconPalette";
import IconPilcrow from "@tabler/icons-react-native/IconPilcrow";
import { act, fireEvent, render, renderHook, screen } from "@virtari-packages/native-test";
import { BaseText } from "@virtari-packages/native-core";
import {
  EditorToolbar, ToolbarChoicePanel, ToolbarColorPanel, ToolbarLinkEntry, normalizeHref, useToolbarInset,
  type EditorToolbarProps, type ToolbarGroup,
} from "../src";

const bold = jest.fn();
const picked = jest.fn();
const groups = (selected = false): ToolbarGroup[] => [
  { key: "marks", label: "Text style", items: [{ type: "action", key: "bold", label: "Bold", icon: IconBold, selected, onPress: bold }] },
  {
    key: "more",
    items: [
      {
        type: "menu", key: "blocks", label: "Blocks", icon: IconPilcrow,
        panel: (close) => <ToolbarChoicePanel label="Block type" options={[{ key: "h1", label: "Heading 1", selected: true }, { key: "quote", label: "Quote" }, { key: "table", label: "Table", disabled: true }]} onSelect={(key) => { picked(key); close(); }} />,
      },
      { type: "menu", key: "color", label: "Color", icon: IconPalette, swatch: "#ff0000", panel: () => <BaseText>Colors here</BaseText> },
      { type: "action", key: "off", label: "Off", icon: IconBold, disabled: true, onPress: bold },
    ],
  },
];
const Bar = (props: Partial<EditorToolbarProps>) => <EditorToolbar open groups={groups()} {...props} />;
beforeEach(() => { bold.mockClear(); picked.mockClear(); });

test("tools have a role, a name and a state, and a press runs the action", async () => {
  await render(<EditorToolbar open groups={groups(true)} placement="top" />);
  expect(screen.getByLabelText("Formatting")).toHaveProp("role", "toolbar");
  expect(screen.getByLabelText("Text style")).toHaveProp("role", "group");
  const tool = screen.getByRole("button", { name: "Bold", selected: true });
  await fireEvent.press(tool);
  expect(bold).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Off", disabled: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Off" }));
  expect(bold).toHaveBeenCalledTimes(1);
});

test("a menu opens its panel beside the tools, which stay mounted, and says it is expanded", async () => {
  await render(<Bar placement="top" />);
  const menu = screen.getByRole("button", { name: "Blocks", expanded: false });
  expect(screen.queryByLabelText("Block type")).toBeNull();
  await fireEvent.press(menu);
  expect(screen.getByRole("button", { name: "Blocks", expanded: true })).toBe(menu);
  expect(screen.getByRole("button", { name: "Bold" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Heading 1", selected: true })).toBeTruthy();
  // Another menu replaces the panel.
  await fireEvent.press(screen.getByRole("button", { name: "Color" }));
  expect(screen.getByText("Colors here")).toBeTruthy();
  expect(screen.queryByLabelText("Block type")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Close" }));
  expect(screen.getByRole("button", { name: "Color", expanded: false })).toBeTruthy();
});

test("a choice closes the panel through close(), and a disabled one does nothing", async () => {
  await render(<Bar placement="top" />);
  await fireEvent.press(screen.getByRole("button", { name: "Blocks" }));
  await fireEvent.press(screen.getByRole("button", { name: "Table" }));
  expect(picked).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Quote" }));
  expect(picked).toHaveBeenCalledWith("quote");
  expect(screen.getByRole("button", { name: "Blocks", expanded: false })).toBeTruthy();
});

test("Android back closes the panel before anything else", async () => {
  const os = Platform.OS;
  Platform.OS = "android";
  const handlers: Array<() => unknown> = [];
  const spy = jest.spyOn(BackHandler, "addEventListener").mockImplementation((_, listener) => { const handler = listener as () => unknown; handlers.push(handler); return { remove: () => { handlers.splice(handlers.indexOf(handler), 1); } }; });
  try {
    await render(<Bar />);
    expect(handlers).toHaveLength(0);
    await fireEvent.press(screen.getByRole("button", { name: "Blocks" }));
    expect(handlers).toHaveLength(1);
    let handled: unknown;
    await act(async () => { handled = handlers[0]!(); });
    expect(handled).toBe(true);
    expect(screen.getByRole("button", { name: "Blocks", expanded: false })).toBeTruthy();
    expect(handlers).toHaveLength(0);
  } finally {
    spy.mockRestore();
    Platform.OS = os;
  }
});

test("the keyboard placement offers Hide keyboard, the top placement does not, and scrollers keep the keyboard up", async () => {
  const hide = jest.fn();
  const view = await render(<Bar onHide={hide} testID="bar" />);
  await fireEvent.press(screen.getByRole("button", { name: "Hide keyboard" }));
  expect(hide).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByRole("button", { name: "Blocks" }));
  const scrollers = screen.getByTestId("bar").queryAll((node) => node.props.keyboardShouldPersistTaps !== undefined);
  expect(scrollers.length).toBeGreaterThanOrEqual(2);
  for (const scroller of scrollers) expect(scroller.props.keyboardShouldPersistTaps).toBe("always");
  await view.rerender(<Bar onHide={hide} placement="top" />);
  expect(screen.queryByRole("button", { name: "Hide keyboard" })).toBeNull();
});

test("closed, it renders nothing", async () => {
  await render(<Bar open={false} placement="top" />);
  expect(screen.queryByRole("button", { name: "Bold" })).toBeNull();
});

test("entry replaces the tools and closes the panel", async () => {
  const view = await render(<Bar placement="top" />);
  await fireEvent.press(screen.getByRole("button", { name: "Blocks" }));
  await view.rerender(<Bar placement="top" entry={<BaseText>Link row</BaseText>} />);
  expect(screen.getByText("Link row")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Bold" })).toBeNull();
  expect(screen.queryByLabelText("Block type")).toBeNull();
});

test("suggestions are listed, announced and pressable, and an empty list shows its words", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const pick = jest.fn();
  const people = [{ key: "ada", label: "Ada", description: "Engineering" }, { key: "alan", label: "Alan" }];
  const view = await render(<Bar placement="top" suggestions={people} suggestionsLabel="People" onSuggestion={pick} suggestionsEmpty="No one" />);
  expect(screen.getByLabelText("People")).toBeTruthy();
  expect(announce).toHaveBeenLastCalledWith("2 suggestions");
  expect(screen.getByText("Engineering")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Ada" }));
  expect(pick).toHaveBeenCalledWith("ada");
  await view.rerender(<Bar placement="top" suggestions={people.slice(0, 1)} suggestionsLabel="People" labels={{ suggestionsCount: "{count} found" }} />);
  expect(announce).toHaveBeenLastCalledWith("1 found");
  await view.rerender(<Bar placement="top" suggestions={[]} suggestionsEmpty="No one" />);
  expect(screen.getByText("No one")).toBeTruthy();
  expect(announce).toHaveBeenLastCalledWith("No one");
  await view.rerender(<Bar placement="top" suggestions={null} />);
  expect(screen.queryByText("No one")).toBeNull();
  announce.mockRestore();
});

test("suggestions that arrive close an open panel", async () => {
  const view = await render(<Bar placement="top" />);
  await fireEvent.press(screen.getByRole("button", { name: "Blocks" }));
  await view.rerender(<Bar placement="top" suggestions={[{ key: "a", label: "Ada" }]} />);
  expect(screen.queryByLabelText("Block type")).toBeNull();
  expect(screen.getByRole("button", { name: "Ada" })).toBeTruthy();
});

test("a row that holds more than fits shows a button that scrolls on", async () => {
  await render(<Bar testID="bar" />);
  expect(screen.queryByRole("button", { name: "More tools" })).toBeNull();
  const scroller = screen.getByTestId("bar").queryAll((node) => node.props.horizontal === true)[0]!;
  await fireEvent(scroller, "layout", { nativeEvent: { layout: { width: 200, height: 40 } } });
  await fireEvent(scroller, "contentSizeChange", 500, 40);
  expect(screen.getByRole("button", { name: "More tools" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Previous tools" })).toBeNull();
  await fireEvent.scroll(scroller, { nativeEvent: { contentOffset: { x: 300, y: 0 } } });
  expect(screen.queryByRole("button", { name: "More tools" })).toBeNull();
  expect(screen.getByRole("button", { name: "Previous tools" })).toBeTruthy();
});

test("the inset covers the bar and an open panel, and is zero for the top placement and when closed", async () => {
  const inset = jest.fn();
  const hook = await renderHook(() => useToolbarInset());
  const view = await render(<Bar onInsetChange={inset} testID="bar" />);
  await fireEvent(screen.getByLabelText("Formatting"), "layout", { nativeEvent: { layout: { width: 390, height: 52 } } });
  expect(inset).toHaveBeenLastCalledWith(52);
  expect(hook.result.current).toBe(52);
  await view.rerender(<Bar onInsetChange={inset} placement="top" />);
  expect(inset).toHaveBeenLastCalledWith(0);
  await view.rerender(<Bar onInsetChange={inset} />);
  expect(inset).toHaveBeenLastCalledWith(52);
  await view.rerender(<Bar onInsetChange={inset} open={false} />);
  expect(inset).toHaveBeenLastCalledWith(0);
  expect(hook.result.current).toBe(0);
});

test("normalizeHref adds a scheme and refuses addresses that run code", () => {
  expect(normalizeHref("example.com/a b")).toBe("https://example.com/a%20b");
  expect(normalizeHref("  https://example.com ")).toBe("https://example.com");
  expect(normalizeHref("http://example.com")).toBe("http://example.com");
  expect(normalizeHref("example.com:8080/x")).toBe("https://example.com:8080/x");
  expect(normalizeHref("localhost:3000")).toBe("https://localhost:3000");
  expect(normalizeHref("//cdn.example.com")).toBe("https://cdn.example.com");
  expect(normalizeHref("ada@example.com")).toBe("mailto:ada@example.com");
  expect(normalizeHref("mailto:ada@example.com")).toBe("mailto:ada@example.com");
  expect(normalizeHref("tel:+15551234")).toBe("tel:+15551234");
  expect(normalizeHref("myapp://note/1")).toBe("myapp://note/1");
  expect(normalizeHref("/docs")).toBe("/docs");
  expect(normalizeHref("#top")).toBe("#top");
  for (const bad of ["", "   ", "javascript:alert(1)", " JavaScript:alert(1)", "java\tscript:alert(1)", "data:text/html,<b>", "vbscript:x", "file:///etc/passwd", "foo:bar", "https://", "hello"]) {
    expect(normalizeHref(bad)).toBeNull();
  }
});

test("the link row applies a normalized address and its words, and names a bad one", async () => {
  const apply = jest.fn(), remove = jest.fn(), cancel = jest.fn();
  await render(<ToolbarLinkEntry href="" text="plan" existing onApply={apply} onRemove={remove} onCancel={cancel} />);
  const address = screen.getByLabelText("Link address");
  expect(address.props).toMatchObject({ keyboardType: "url", autoCapitalize: "none", autoCorrect: false, autoComplete: "url", textContentType: "URL" });
  expect(screen.getByRole("button", { name: "Apply link", disabled: true })).toBeTruthy();
  await fireEvent.changeText(address, "javascript:alert(1)");
  await fireEvent.press(screen.getByRole("button", { name: "Apply link" }));
  expect(apply).not.toHaveBeenCalled();
  expect(screen.getByText("Enter a web, mail or phone address")).toBeTruthy();
  await fireEvent.changeText(address, "example.com");
  expect(screen.queryByText("Enter a web, mail or phone address")).toBeNull();
  await fireEvent.changeText(screen.getByLabelText("Link text"), "the plan");
  await fireEvent(address, "submitEditing");
  expect(apply).toHaveBeenCalledWith("https://example.com", "the plan");
  await fireEvent.press(screen.getByRole("button", { name: "Remove link" }));
  await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(cancel).toHaveBeenCalledTimes(1);
});

test("a new link has no Remove and no second field", async () => {
  const apply = jest.fn();
  await render(<ToolbarLinkEntry href="https://example.com" existing={false} onApply={apply} onRemove={jest.fn()} onCancel={jest.fn()} labels={{ apply: "Save" }} />);
  expect(screen.queryByRole("button", { name: "Remove link" })).toBeNull();
  expect(screen.queryByLabelText("Link text")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Save" }));
  expect(apply).toHaveBeenCalledWith("https://example.com", undefined);
});

test("the color panel leads with no color, checks the chosen swatch and gives null to clear", async () => {
  const select = jest.fn();
  function Host() {
    const [value, setValue] = useState<string | undefined>("#FFEE00");
    return <View><ToolbarColorPanel label="Text color" swatches={[{ key: "y", label: "Yellow", value: "#ffee00" }, { key: "n", label: "Navy", value: "rgb(0, 0, 80)" }]} value={value} onSelect={(next) => { select(next); setValue(next ?? undefined); }} /></View>;
  }
  await render(<Host />);
  expect(screen.getByLabelText("Text color")).toHaveProp("role", "radiogroup");
  const radios = screen.getAllByRole("radio");
  expect(radios.map((radio) => radio.props.accessibilityLabel)).toEqual(["No color", "Yellow", "Navy"]);
  expect(screen.getByRole("radio", { name: "Yellow", checked: true })).toBeTruthy();
  for (const radio of radios) expect(radio.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ width: 44, height: 44 })]));
  await fireEvent.press(screen.getByRole("radio", { name: "Navy" }));
  expect(select).toHaveBeenLastCalledWith("rgb(0, 0, 80)");
  expect(screen.getByRole("radio", { name: "Navy", checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("radio", { name: "No color" }));
  expect(select).toHaveBeenLastCalledWith(null);
  expect(screen.getByRole("radio", { name: "No color", checked: true })).toBeTruthy();
});
