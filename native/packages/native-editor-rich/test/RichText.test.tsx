import { Linking, UIManager } from "react-native";
import { createTheme } from "@virtari-packages/native-core";
import { render, screen } from "@virtari-packages/native-test";
import { ENGINE_MISSING, RichText } from "../src";
import { engine, resetEngine } from "./engineMock";

jest.mock("react-native-enriched-html", () => require("./engineMock"));

const light = createTheme({ scheme: "light" }), dark = createTheme({ scheme: "dark" });
beforeEach(resetEngine);

describe("RichText", () => {
  it("draws a sanitized document with role colors of the current theme", async () => {
    await render(<RichText html={`<p><span style="color: ${light.color.infoText}">a</span><script>alert(1)</script></p>`} accessibilityLabel="Message" />, { theme: "dark" });
    expect(engine.text.children).toBe(`<p><span style="color: ${dark.color.infoText}">a</span></p>`);
    expect(screen.getByLabelText("Message")).toBeTruthy();
    expect(engine.text.htmlStyle.a.color).toBe(dark.color.textLink);
    expect(engine.text.htmlStyle.mention.pressBackgroundColor).toBeTruthy();
    expect(engine.text.style.color).toBe(dark.color.text);
  });

  it("opens a pressed link, or hands it to the app", async () => {
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const view = await render(<RichText html="<p>a</p>" />);
    engine.text.onLinkPress({ url: "https://example.com" });
    expect(open).toHaveBeenCalledWith("https://example.com");
    const onLinkPress = jest.fn();
    await view.rerender(<RichText html="<p>a</p>" onLinkPress={onLinkPress} />);
    engine.text.onLinkPress({ url: "mailto:a@example.com" });
    expect(onLinkPress).toHaveBeenCalledWith("mailto:a@example.com");
    expect(open).toHaveBeenCalledTimes(1);
    open.mockRestore();
  });

  it("never opens or reports an unsafe address", async () => {
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const onLinkPress = jest.fn();
    const view = await render(<RichText html="<p>a</p>" />);
    engine.text.onLinkPress({ url: "javascript:alert(1)" });
    await view.rerender(<RichText html="<p>a</p>" onLinkPress={onLinkPress} />);
    engine.text.onLinkPress({ url: "intent://x" });
    expect(open).not.toHaveBeenCalled();
    expect(onLinkPress).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it("reports a pressed mention and image", async () => {
    const onMentionPress = jest.fn(), onImagePress = jest.fn();
    await render(<RichText html="<p>a</p>" onMentionPress={onMentionPress} onImagePress={onImagePress} selectable numberOfLines={3} />);
    engine.text.onMentionPress({ text: "@Ada", indicator: "@", attributes: { "data-id": "1" } });
    engine.text.onImagePress({ image: { uri: "https://example.com/a.png", width: 10, height: 5 } });
    expect(onMentionPress).toHaveBeenCalledWith({ text: "@Ada", indicator: "@", attributes: { "data-id": "1" } });
    expect(onImagePress).toHaveBeenCalledWith({ uri: "https://example.com/a.png", width: 10, height: 5 });
    expect(engine.text).toMatchObject({ selectable: true, numberOfLines: 3 });
  });

  it("fails with one sentence when the native view is not in the build", async () => {
    jest.spyOn(UIManager, "hasViewManagerConfig").mockReturnValue(false);
    const quiet = jest.spyOn(console, "error").mockImplementation(() => {});
    await expect(render(<RichText html="<p>a</p>" />)).rejects.toThrow(ENGINE_MISSING);
    quiet.mockRestore();
  });
});
