import { createRef, type ReactElement } from "react";
import { AccessibilityInfo, Dimensions, Image, UIManager } from "react-native";
import { createTheme } from "@virtari-packages/native-core";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { ENGINE_MISSING, RichEditor, richMetrics, type RichEditorHandle } from "../src";
import { engine, engineState, flag, resetEngine } from "./engineMock";

jest.mock("react-native-enriched-html", () => require("./engineMock"));
// The bar is another package's work. Here only what the editor hands it is checked.
const bar: { props: Record<string, any> | null } = { props: null };
jest.mock("@virtari-packages/native-editor-toolbar", () => ({
  EditorToolbar: (props: Record<string, any>) => { bar.props = props; return null; },
  ToolbarLinkEntry: () => null,
  ToolbarColorPanel: () => null,
  ToolbarChoicePanel: () => null,
}));

const light = createTheme({ scheme: "light" }), dark = createTheme({ scheme: "dark" });
const items = () => (bar.props!.groups as Array<{ key: string; items: Array<Record<string, any>> }>).flatMap((group) => group.items);
const tool = (key: string) => items().find((item) => item.key === key)!;
const report = (over: Record<string, unknown> = {}) => act(async () => engine.props.onChangeState({ nativeEvent: engineState(over) }));
const flushPromises = () => act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
const mount = (element: ReactElement, provider?: Parameters<typeof render>[1]) => render(element, provider);

beforeEach(() => { resetEngine(); bar.props = null; });

describe("RichEditor", () => {
  it("fails with one sentence when the native view is not in the build", async () => {
    jest.spyOn(UIManager, "hasViewManagerConfig").mockReturnValue(false);
    const quiet = jest.spyOn(console, "error").mockImplementation(() => {});
    await expect(mount(<RichEditor />)).rejects.toThrow(ENGINE_MISSING);
    expect(ENGINE_MISSING).toMatch(/development build/);
    expect(ENGINE_MISSING).toMatch(/native-editor/);
    quiet.mockRestore();
  });

  it("sanitizes the first document and shows its role colors in the current theme", async () => {
    const stored = light.color.dangerText;
    await mount(<RichEditor defaultValue={`<p onclick="x()"><span style="color: ${stored}">a</span><script>alert(1)</script><a href="javascript:alert(1)">b</a></p>`} />, { theme: "dark" });
    expect(engine.props.defaultValue).toBe(`<p><span style="color: ${dark.color.dangerText}">a</span><a>b</a></p>`);
  });

  it("keeps the first document when the prop changes, because the engine is uncontrolled", async () => {
    const view = await mount(<RichEditor defaultValue="<p>one</p>" />);
    await view.rerender(<RichEditor defaultValue="<p>two</p>" />);
    expect(engine.props.defaultValue).toBe("<p>one</p>");
  });

  it("themes every part of the document, and again when the theme changes", async () => {
    const view = await mount(<RichEditor mentions={[{ indicator: "@", search: () => [] }]} />);
    const style = engine.props.htmlStyle;
    for (const part of ["h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "codeblock", "code", "a", "mention", "ol", "ul", "ulCheckbox"]) expect(style[part]).toBeDefined();
    expect(style.a.color).toBe(light.color.textLink);
    expect(style.mention["@"].color).toBe(light.color.primaryText);
    expect(engine.props.style.color).toBe(light.color.text);
    expect(engine.props.placeholderTextColor).toBe(light.color.textPlaceholder);
    expect(engine.props.cursorColor).toBe(light.color.ring);
    expect(engine.props.selectionColor).toBeTruthy();
    await view.unmount();
    resetEngine();
    await mount(<RichEditor />, { theme: "dark" });
    expect(engine.props.htmlStyle.a.color).toBe(dark.color.textLink);
    expect(engine.props.htmlStyle.codeblock.backgroundColor).toBe(dark.color.surfaceContainerHigh);
    expect(engine.props.style.color).toBe(dark.color.text);
  });

  it("names the input and passes field state", async () => {
    await mount(<RichEditor accessibilityLabel="Notes" accessibilityHint="Shared with the team" required invalid />);
    expect(screen.getByLabelText("Notes")).toBeTruthy();
    expect(engine.props.accessibilityHint).toBe("Shared with the team");
    expect(engine.props["aria-required"]).toBe(true);
    expect(engine.props["aria-invalid"]).toBe(true);
    expect(engine.props.editable).toBe(true);
  });

  it.each([["disabled", { disabled: true }], ["readOnly", { readOnly: true }]])("is not editable and has no bar when %s", async (_name, props) => {
    await mount(<RichEditor {...props} />);
    expect(engine.props.editable).toBe(false);
    expect(bar.props).toBeNull();
  });

  it("grows between minRows and maxRows, and scrolls inside only with a limit", async () => {
    const view = await mount(<RichEditor minRows={2} maxRows={5} />);
    // Rows follow the reader's text size, which Jest reports as 2.
    const row = engine.props.style.lineHeight * Dimensions.get("window").fontScale;
    expect(engine.props.style.minHeight).toBe(row * 2);
    expect(engine.props.style.maxHeight).toBe(row * 5);
    expect(engine.props.style.height).toBeUndefined();
    expect(engine.props.scrollEnabled).toBe(true);
    await view.rerender(<RichEditor />);
    expect(engine.props.style.maxHeight).toBeUndefined();
    expect(engine.props.scrollEnabled).toBe(false);
  });

  describe("tools", () => {
    it("offers every tool in groups, image and mention only when they can work", async () => {
      const view = await mount(<RichEditor />);
      expect(bar.props!.groups.map((group: { key: string }) => group.key)).toEqual(["inline", "block", "list", "style", "insert", "clear"]);
      expect(items().map((item) => item.key)).toEqual(["bold", "italic", "underline", "strike", "code", "heading", "quote", "codeBlock", "bulletList", "orderedList", "checkList", "align", "textColor", "highlight", "fontSize", "link", "clear"]);
      await view.rerender(<RichEditor onRequestImage={async () => null} mentions={[{ indicator: "@", search: () => [] }, { indicator: "#", search: () => [] }]} />);
      expect(items().map((item) => item.key)).toEqual(expect.arrayContaining(["image", "mention:@", "mention:#"]));
      expect(engine.props.mentionIndicators).toEqual(["@", "#"]);
    });

    it("offers only the tools named", async () => {
      await mount(<RichEditor tools={["bold", "italic", "link"]} />);
      expect(items().map((item) => item.key)).toEqual(["bold", "italic", "link"]);
    });

    it("shows what is on, and disables what the engine blocks", async () => {
      await mount(<RichEditor />);
      await report({ bold: flag(true), italic: flag(false, true), codeBlock: flag(true), link: flag(false, true), unorderedList: flag(false, false, true) });
      expect(tool("bold")).toMatchObject({ selected: true, disabled: false });
      expect(tool("italic")).toMatchObject({ selected: false, disabled: true });
      expect(tool("codeBlock").selected).toBe(true);
      expect(tool("link").disabled).toBe(true);
      // Conflicting only means the engine replaces the other format, so the tool stays usable.
      expect(tool("bulletList").disabled).toBe(false);
    });

    it("runs the engine's command for each toggle", async () => {
      await mount(<RichEditor />);
      const pairs: Array<[string, keyof typeof engine.commands]> = [
        ["bold", "toggleBold"], ["italic", "toggleItalic"], ["underline", "toggleUnderline"], ["strike", "toggleStrikeThrough"], ["code", "toggleInlineCode"],
        ["quote", "toggleBlockQuote"], ["codeBlock", "toggleCodeBlock"], ["bulletList", "toggleUnorderedList"], ["orderedList", "toggleOrderedList"], ["checkList", "toggleCheckboxList"],
      ];
      for (const [key, command] of pairs) {
        await act(async () => tool(key).onPress());
        expect(engine.commands[command]).toHaveBeenCalledTimes(1);
      }
      expect(engine.commands.toggleCheckboxList).toHaveBeenCalledWith(false);
    });

    it("changes the paragraph kind from the text style panel", async () => {
      await mount(<RichEditor headingLevels={[1, 2, 3]} />);
      const close = jest.fn();
      let panel = tool("heading").panel(close).props;
      expect(panel.options.map((option: { key: string }) => option.key)).toEqual(["paragraph", "h1", "h2", "h3"]);
      expect(panel.options[0].selected).toBe(true);
      await act(async () => panel.onSelect("h2"));
      expect(engine.commands.toggleH2).toHaveBeenCalledTimes(1);
      expect(close).toHaveBeenCalled();
      await report({ h2: flag(true) });
      expect(tool("heading").selected).toBe(true);
      panel = tool("heading").panel(close).props;
      expect(panel.options.find((option: { key: string }) => option.key === "h2").selected).toBe(true);
      await act(async () => panel.onSelect("h2"));
      expect(engine.commands.toggleH2).toHaveBeenCalledTimes(1);
      await act(async () => panel.onSelect("paragraph"));
      expect(engine.commands.toggleH2).toHaveBeenCalledTimes(2);
    });

    it("aligns, and returns to the text's own direction when the current choice is picked again", async () => {
      await mount(<RichEditor />);
      await act(async () => tool("align").panel(() => {}).props.onSelect("center"));
      expect(engine.commands.setTextAlignment).toHaveBeenLastCalledWith("center");
      await report({ alignment: "center" });
      expect(tool("align").selected).toBe(true);
      await act(async () => tool("align").panel(() => {}).props.onSelect("center"));
      expect(engine.commands.setTextAlignment).toHaveBeenLastCalledWith("auto");
    });

    it("colors, highlights and sizes with theme values, and removes them", async () => {
      await mount(<RichEditor />, { theme: "dark" });
      const colors = tool("textColor").panel(() => {}).props;
      expect(colors.swatches.map((swatch: { key: string }) => swatch.key)).toEqual(["primary", "success", "warning", "danger", "info", "accent", "muted"]);
      expect(colors.swatches.find((swatch: { key: string }) => swatch.key === "danger")).toMatchObject({ label: "Red", value: dark.color.dangerText });
      await act(async () => colors.onSelect(dark.color.dangerText));
      expect(engine.commands.setStyle).toHaveBeenLastCalledWith({ foregroundColor: dark.color.dangerText });
      await act(async () => tool("highlight").panel(() => {}).props.onSelect(null));
      expect(engine.commands.setStyle).toHaveBeenLastCalledWith({ backgroundColor: null });
      await report({ customStyle: { foregroundColor: dark.color.dangerText.toUpperCase(), backgroundColor: "", fontSize: 20, fontFamily: "" } });
      expect(tool("textColor")).toMatchObject({ selected: true, swatch: dark.color.dangerText });
      expect(tool("fontSize").selected).toBe(true);
      const sizes = tool("fontSize").panel(() => {}).props;
      expect(sizes.options.find((option: { selected?: boolean }) => option.selected).key).toBe("xl");
      await act(async () => sizes.onSelect("base"));
      expect(engine.commands.setStyle).toHaveBeenLastCalledWith({ fontSize: null });
      await act(async () => sizes.onSelect("lg"));
      expect(engine.commands.setStyle).toHaveBeenLastCalledWith({ fontSize: 18 });
    });

    it("clears the character formats that are on", async () => {
      await mount(<RichEditor />);
      await report({ bold: flag(true), underline: flag(true), inlineCode: flag(true, true) });
      await act(async () => tool("clear").onPress());
      expect(engine.commands.toggleBold).toHaveBeenCalledTimes(1);
      expect(engine.commands.toggleUnderline).toHaveBeenCalledTimes(1);
      expect(engine.commands.toggleItalic).not.toHaveBeenCalled();
      expect(engine.commands.toggleInlineCode).not.toHaveBeenCalled();
      expect(engine.commands.setStyle).toHaveBeenCalledWith({ foregroundColor: null, backgroundColor: null, fontSize: null, fontFamily: null });
    });

    it("puts the bar on the keyboard when narrow and above the text when the editor itself is wide", async () => {
      await mount(<RichEditor testID="editor" />);
      expect(bar.props).toMatchObject({ placement: "keyboard", open: false });
      expect(bar.props!.onHide).toBeDefined();
      await act(async () => engine.props.onFocus());
      expect(bar.props!.open).toBe(true);
      await fireEvent(screen.getByTestId("editor"), "layout", { nativeEvent: { layout: { width: 720, height: 200, x: 0, y: 0 } } });
      expect(bar.props).toMatchObject({ placement: "top", open: true });
      expect(bar.props!.onHide).toBeUndefined();
    });

    it("keeps a placement that was asked for", async () => {
      await mount(<RichEditor testID="editor" toolbarPlacement="keyboard" />);
      await fireEvent(screen.getByTestId("editor"), "layout", { nativeEvent: { layout: { width: 900, height: 200, x: 0, y: 0 } } });
      expect(bar.props!.placement).toBe("keyboard");
    });

    it("has no bar with toolbar={false}", async () => {
      await mount(<RichEditor toolbar={false} />);
      expect(bar.props).toBeNull();
    });
  });

  describe("links", () => {
    it("links the selection with a safe address and refuses an unsafe one", async () => {
      await mount(<RichEditor />);
      await act(async () => engine.props.onChangeSelection({ nativeEvent: { start: 4, end: 9, text: "words" } }));
      await act(async () => tool("link").onPress());
      expect(bar.props!.entry.props).toMatchObject({ href: "", text: "words", existing: false });
      await act(async () => bar.props!.entry.props.onApply("javascript:alert(1)", "words"));
      expect(engine.commands.setLink).not.toHaveBeenCalled();
      expect(bar.props!.entry).toBeUndefined();
      await act(async () => tool("link").onPress());
      await act(async () => bar.props!.entry.props.onApply("https://example.com", "new words"));
      expect(engine.commands.setLink).toHaveBeenCalledWith(4, 9, "new words", "https://example.com");
      expect(engine.commands.focus).toHaveBeenCalled();
    });

    it("edits and removes the link at the caret", async () => {
      await mount(<RichEditor />);
      await act(async () => engine.props.onLinkDetected({ text: "docs", url: "https://example.com/docs", start: 2, end: 6 }));
      await report({ link: flag(true) });
      expect(tool("link").selected).toBe(true);
      await act(async () => tool("link").onPress());
      expect(bar.props!.entry.props).toMatchObject({ href: "https://example.com/docs", text: "docs", existing: true });
      await act(async () => bar.props!.entry.props.onRemove());
      expect(engine.commands.removeLink).toHaveBeenCalledWith(2, 6);
      await act(async () => tool("link").onPress());
      await act(async () => bar.props!.entry.props.onCancel());
      expect(bar.props!.entry).toBeUndefined();
      expect(engine.commands.setLink).not.toHaveBeenCalled();
    });

    it("turns typed addresses into links unless asked not to", async () => {
      const view = await mount(<RichEditor />);
      expect("linkRegex" in engine.props).toBe(false);
      await view.rerender(<RichEditor autoLink={false} />);
      expect(engine.props.linkRegex).toBeNull();
    });
  });

  describe("images", () => {
    it("inserts what the app's picker returns, sized to the editor", async () => {
      const pick = jest.fn(async () => ({ src: "https://example.com/a.jpg", aspectRatio: 2 }));
      await mount(<RichEditor testID="editor" onRequestImage={pick} />);
      await fireEvent(screen.getByTestId("editor"), "layout", { nativeEvent: { layout: { width: 300, height: 200, x: 0, y: 0 } } });
      await act(async () => tool("image").onPress());
      await flushPromises();
      expect(engine.commands.setImage).toHaveBeenCalledWith("https://example.com/a.jpg", 300, 150);
    });

    it("measures an image that comes without a ratio, and never draws it larger than it is", async () => {
      const size = jest.spyOn(Image, "getSize").mockImplementation(((_uri: string, ok: (w: number, h: number) => void) => ok(200, 100)) as never);
      const ref = createRef<RichEditorHandle>();
      await mount(<RichEditor ref={ref} />);
      let done = false;
      await act(async () => { done = await ref.current!.insertImage({ src: "https://example.com/small.png" }); });
      expect(done).toBe(true);
      expect(engine.commands.setImage).toHaveBeenCalledWith("https://example.com/small.png", 200, 100);
      size.mockRestore();
    });

    it("does nothing when the picker is cancelled or the address is not an image address", async () => {
      const ref = createRef<RichEditorHandle>();
      await mount(<RichEditor ref={ref} onRequestImage={async () => null} />);
      await act(async () => tool("image").onPress());
      await flushPromises();
      let done = true;
      await act(async () => { done = await ref.current!.insertImage({ src: "javascript:alert(1)", aspectRatio: 1 }); });
      expect(done).toBe(false);
      expect(engine.commands.setImage).not.toHaveBeenCalled();
    });

    it("uploads pasted images through the hook and inserts the results in order", async () => {
      const upload = jest.fn(async (images: Array<{ uri: string }>) => images.map((image, index) => (index === 1 ? null : { src: `https://cdn.example.com/${index}.png`, aspectRatio: 1 })));
      const view = await mount(<RichEditor />);
      expect(engine.props.onPasteImages).toBeUndefined();
      await view.rerender(<RichEditor onPasteImages={upload} />);
      await act(async () => engine.props.onPasteImages({ nativeEvent: { images: [{ uri: "file:///a.png", type: "image/png", width: 10, height: 10 }, { uri: "file:///b.png", type: "image/png", width: 10, height: 10 }, { uri: "file:///c.png", type: "image/png", width: 10, height: 10 }] } }));
      await flushPromises();
      await flushPromises();
      expect(upload).toHaveBeenCalledWith([expect.objectContaining({ uri: "file:///a.png" }), expect.anything(), expect.anything()]);
      expect(engine.commands.setImage.mock.calls.map((call) => call[0])).toEqual(["https://cdn.example.com/0.png", "https://cdn.example.com/2.png"]);
    });
  });

  describe("mentions", () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());
    const people = [{ key: "1", label: "Ada", attributes: { "data-id": "1" } }, { key: "2", label: "Alan", description: "Design" }];

    it("searches while typing after the sign and inserts the choice", async () => {
      const search = jest.fn(async (query: string) => people.filter((person) => person.label.toLowerCase().startsWith(query)));
      await mount(<RichEditor mentions={[{ indicator: "@", search }]} />);
      expect(bar.props!.suggestions).toBeNull();
      await act(async () => engine.props.onStartMention("@"));
      await act(async () => { jest.runOnlyPendingTimers(); await Promise.resolve(); await Promise.resolve(); });
      expect(search).toHaveBeenLastCalledWith("");
      expect(bar.props!.suggestions.map((row: { label: string }) => row.label)).toEqual(["Ada", "Alan"]);
      await act(async () => engine.props.onChangeMention({ indicator: "@", text: "ad" }));
      await act(async () => { jest.runOnlyPendingTimers(); await Promise.resolve(); await Promise.resolve(); });
      expect(search).toHaveBeenLastCalledWith("ad");
      expect(bar.props!.suggestions).toEqual([expect.objectContaining({ key: "1", label: "Ada" })]);
      await act(async () => bar.props!.onSuggestion("1"));
      expect(engine.commands.setMention).toHaveBeenCalledWith("@", "@Ada", { "data-id": "1" });
      expect(bar.props!.suggestions).toBeNull();
    });

    it("drops an answer that arrives after a newer question", async () => {
      const answers: Array<(items: typeof people) => void> = [];
      const search = jest.fn(() => new Promise<typeof people>((resolve) => { answers.push(resolve); }));
      await mount(<RichEditor mentions={[{ indicator: "#", search }]} />);
      await act(async () => engine.props.onStartMention("#"));
      await act(async () => { jest.runOnlyPendingTimers(); await Promise.resolve(); });
      await act(async () => engine.props.onChangeMention({ indicator: "#", text: "a" }));
      await act(async () => { jest.runOnlyPendingTimers(); await Promise.resolve(); });
      expect(answers).toHaveLength(2);
      await act(async () => { answers[1]!([people[1]!]); await Promise.resolve(); });
      await act(async () => { answers[0]!(people); await Promise.resolve(); });
      expect(bar.props!.suggestions.map((row: { label: string }) => row.label)).toEqual(["Alan"]);
    });

    it("closes the list when the mention ends, and shows an empty list as such", async () => {
      await mount(<RichEditor mentions={[{ indicator: "@", search: () => [] }]} />);
      await act(async () => engine.props.onStartMention("@"));
      await act(async () => { jest.runOnlyPendingTimers(); await Promise.resolve(); await Promise.resolve(); });
      expect(bar.props!.suggestions).toEqual([]);
      expect(bar.props!.suggestionsEmpty).toBe("No matches");
      await act(async () => engine.props.onEndMention("@"));
      expect(bar.props!.suggestions).toBeNull();
    });

    it("starts a mention from the bar", async () => {
      await mount(<RichEditor mentions={[{ indicator: "#", search: () => [] }]} />);
      await act(async () => tool("mention:#").onPress());
      expect(engine.commands.startMention).toHaveBeenCalledWith("#");
    });
  });

  describe("text and HTML out", () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it("reports plain text on every change and HTML once after a pause", async () => {
      const onChangeText = jest.fn(), onChangeHtml = jest.fn();
      await mount(<RichEditor onChangeText={onChangeText} onChangeHtml={onChangeHtml} htmlDelay={300} />);
      for (const value of ["h", "he", "hey"]) {
        engine.html = `<html>\n<p>${value}</p>\n</html>`;
        await act(async () => engine.props.onChangeText({ nativeEvent: { value } }));
        await act(async () => { jest.advanceTimersByTime(100); });
      }
      expect(onChangeText.mock.calls.map((call) => call[0])).toEqual(["h", "he", "hey"]);
      expect(engine.commands.getHTML).not.toHaveBeenCalled();
      await act(async () => { jest.advanceTimersByTime(300); await Promise.resolve(); await Promise.resolve(); });
      expect(engine.commands.getHTML).toHaveBeenCalledTimes(1);
      expect(onChangeHtml).toHaveBeenCalledTimes(1);
      expect(onChangeHtml).toHaveBeenCalledWith("<html>\n<p>hey</p>\n</html>");
      // A change of formatting alone also counts, and the same HTML is not reported twice.
      await act(async () => tool("bold").onPress());
      await act(async () => { jest.advanceTimersByTime(300); await Promise.resolve(); await Promise.resolve(); });
      expect(engine.commands.getHTML).toHaveBeenCalledTimes(2);
      expect(onChangeHtml).toHaveBeenCalledTimes(1);
    });

    it("does not ask the engine for HTML when nobody listens", async () => {
      await mount(<RichEditor />);
      await act(async () => engine.props.onChangeText({ nativeEvent: { value: "a" } }));
      await act(async () => { jest.runAllTimers(); });
      expect(engine.commands.getHTML).not.toHaveBeenCalled();
    });

    it("gives out stored colors from getHTML, whatever the theme", async () => {
      const ref = createRef<RichEditorHandle>();
      await mount(<RichEditor ref={ref} />, { theme: "dark" });
      engine.html = `<html>\n<p><span style="color: ${dark.color.successText.toUpperCase()};">ok</span></p>\n</html>`;
      await expect(ref.current!.getHTML()).resolves.toBe(`<html>\n<p><span style="color: ${light.color.successText};">ok</span></p>\n</html>`);
    });

    it("sanitizes setValue, and clear empties the document", async () => {
      const ref = createRef<RichEditorHandle>();
      await mount(<RichEditor ref={ref} showCount />);
      await act(async () => ref.current!.setValue("<p>two words<img src=x onerror=alert(1)></p>"));
      expect(engine.commands.setValue).toHaveBeenLastCalledWith("<p>two words<img src=\"x\"></p>");
      expect(ref.current!.getMetrics()).toMatchObject({ wordCount: 2, characterCount: 9, isEmpty: false });
      expect(screen.getByText("2 words")).toBeTruthy();
      await act(async () => ref.current!.clear());
      expect(engine.commands.setValue).toHaveBeenLastCalledWith("");
      expect(ref.current!.getMetrics().isEmpty).toBe(true);
    });

    it("counts toward maxLength, and says so once when the text goes over", async () => {
      const say = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
      await mount(<RichEditor maxLength={5} defaultValue="<p>abc</p>" />);
      expect(screen.getByText("3 of 5 characters")).toBeTruthy();
      expect(engine.props["aria-invalid"]).toBeUndefined();
      await act(async () => engine.props.onChangeText({ nativeEvent: { value: "abcdefg" } }));
      expect(screen.getByText("7 of 5 characters")).toBeTruthy();
      expect(engine.props["aria-invalid"]).toBe(true);
      await act(async () => engine.props.onChangeText({ nativeEvent: { value: "abcdefgh" } }));
      expect(say).toHaveBeenCalledTimes(1);
      expect(say).toHaveBeenCalledWith("2 characters over the limit");
      say.mockRestore();
    });

    it("rewrites role colors in the open document when the theme changes", async () => {
      const { VirtariProvider } = jest.requireActual("@virtari-packages/native-core");
      const Host = ({ theme }: { theme: "light" | "dark" }) => (
        <VirtariProvider theme={theme} motion="reduced"><RichEditor defaultValue={`<p><span style="color: ${light.color.dangerText}">a</span></p>`} /></VirtariProvider>
      );
      const view = await mount(<Host theme="light" />);
      expect(engine.html).toContain(light.color.dangerText);
      await view.rerender(<Host theme="dark" />);
      await act(async () => { await Promise.resolve(); await Promise.resolve(); });
      expect(engine.mounts).toBeGreaterThan(1);
      expect(engine.commands.setValue).toHaveBeenCalledWith(`<p><span style="color: ${dark.color.dangerText}">a</span></p>`);
      expect(engine.props.htmlStyle.a.color).toBe(dark.color.textLink);
    });
  });

  it("counts what a reader sees", async () => {
    expect(richMetrics("one two\nthree\u200b \ufffc")).toMatchObject({ wordCount: 3, characterCount: 13, isEmpty: false });
    expect(richMetrics("\u200b\n ")).toMatchObject({ wordCount: 0, isEmpty: true });
    expect(richMetrics("👍🏽é").characterCount).toBe(3);
  });

  it("submits instead of adding a line for a chat box", async () => {
    const onSubmit = jest.fn();
    await mount(<RichEditor submitBehavior="submit" returnKeyType="send" onSubmit={onSubmit} />);
    expect(engine.props).toMatchObject({ submitBehavior: "submit", returnKeyType: "send" });
    await act(async () => engine.props.onSubmitEditing({ nativeEvent: { text: "hi\u200b" } }));
    expect(onSubmit).toHaveBeenCalledWith("hi");
  });

  it("turns Markdown shortcuts on by default and off on request", async () => {
    const view = await mount(<RichEditor />);
    expect(engine.props.textShortcuts).toEqual(expect.arrayContaining([{ trigger: "# ", style: "h1" }, { trigger: "###### ", style: "h6" }, { trigger: "[] ", style: "checkbox_list" }, { trigger: "**", style: "bold" }]));
    await view.rerender(<RichEditor markdownShortcuts={false} />);
    expect(engine.props.textShortcuts).toEqual([]);
  });

  it("passes entries for the selection menu", async () => {
    const onPress = jest.fn();
    await mount(<RichEditor contextMenuItems={[{ text: "Define", onPress }]} />);
    engine.props.contextMenuItems[0].onPress({ text: "word", selection: { start: 1, end: 5 }, styleState: engineState() });
    expect(onPress).toHaveBeenCalledWith({ text: "word", selection: { start: 1, end: 5 } });
  });

  it("works through the ref", async () => {
    const ref = createRef<RichEditorHandle>();
    await mount(<RichEditor ref={ref} />);
    await act(async () => { ref.current!.focus(); ref.current!.toggle("bold"); ref.current!.setHeading(3); ref.current!.startMention("@"); ref.current!.insertMention("@", "@Ada", { "data-id": "1" }); ref.current!.setSelection(1, 2); });
    expect(engine.commands.focus).toHaveBeenCalled();
    expect(engine.commands.toggleBold).toHaveBeenCalledTimes(1);
    expect(engine.commands.toggleH3).toHaveBeenCalledTimes(1);
    expect(engine.commands.startMention).toHaveBeenCalledWith("@");
    expect(engine.commands.setMention).toHaveBeenCalledWith("@", "@Ada", { "data-id": "1" });
    expect(engine.commands.setSelection).toHaveBeenCalledWith(1, 2);
    expect(ref.current!.insertLink("javascript:alert(1)")).toBe(false);
    await act(async () => { expect(ref.current!.insertLink("https://example.com", "site")).toBe(true); });
    expect(engine.commands.setLink).toHaveBeenCalledWith(0, 0, "site", "https://example.com");
    await act(async () => ref.current!.blur());
    expect(engine.commands.blur).toHaveBeenCalled();
  });

  it("tells focus and blur once each", async () => {
    jest.useFakeTimers();
    const onFocus = jest.fn(), onBlur = jest.fn();
    await mount(<RichEditor onFocus={onFocus} onBlur={onBlur} />);
    await act(async () => { engine.props.onFocus(); engine.props.onBlur(); engine.props.onFocus(); });
    await act(async () => { jest.runAllTimers(); });
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).not.toHaveBeenCalled();
    await act(async () => engine.props.onBlur());
    await act(async () => { jest.runAllTimers(); });
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(bar.props!.open).toBe(false);
    jest.useRealTimers();
  });
});
