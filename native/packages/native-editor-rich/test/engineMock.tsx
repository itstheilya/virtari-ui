/* Stands in for react-native-enriched-html under Jest, where there is no native view. Use it with `jest.mock("react-native-enriched-html", () => require("./engineMock"))`. */
import { useImperativeHandle, type Ref } from "react";
import { Text, UIManager, View } from "react-native";

const COMMANDS = [
  "focus", "blur", "setValue", "setSelection", "toggleBold", "toggleItalic", "toggleUnderline", "toggleStrikeThrough", "toggleInlineCode",
  "toggleH1", "toggleH2", "toggleH3", "toggleH4", "toggleH5", "toggleH6", "toggleCodeBlock", "toggleBlockQuote", "toggleOrderedList", "toggleUnorderedList",
  "toggleCheckboxList", "setLink", "removeLink", "setImage", "startMention", "setMention", "setTextAlignment", "setStyle",
] as const;

type Command = (typeof COMMANDS)[number];
export type EngineMock = Record<Command, jest.Mock> & { getHTML: jest.Mock<Promise<string>, []> };

/** What the test sees of the mounted input: its last props, its commands and the HTML it holds. */
export const engine: { props: Record<string, any>; text: Record<string, any>; commands: EngineMock; html: string; mounts: number } = {
  props: {}, text: {}, commands: {} as EngineMock, html: "", mounts: 0,
};

export function resetEngine() {
  engine.props = {};
  engine.text = {};
  engine.html = "";
  engine.mounts = 0;
  engine.commands = Object.fromEntries(COMMANDS.map((name) => [name, jest.fn()])) as unknown as EngineMock;
  engine.commands.setValue.mockImplementation((value: string) => { engine.html = value; });
  engine.commands.getHTML = jest.fn(() => Promise.resolve(engine.html));
  // Jest has no native views, and the editor refuses to render without the engine's.
  jest.spyOn(UIManager, "hasViewManagerConfig").mockReturnValue(true);
}
resetEngine();

const flag = (isActive = false, isBlocking = false, isConflicting = false) => ({ isActive, isBlocking, isConflicting });
/** A formatting state as the engine reports it, with nothing on. */
export function engineState(over: Record<string, unknown> = {}) {
  const names = ["bold", "italic", "underline", "strikeThrough", "inlineCode", "h1", "h2", "h3", "h4", "h5", "h6", "codeBlock", "blockQuote", "orderedList", "unorderedList", "link", "image", "mention", "checkboxList"];
  return { ...Object.fromEntries(names.map((name) => [name, flag()])), alignment: "auto", customStyle: { foregroundColor: "", backgroundColor: "", fontSize: 0, fontFamily: "" }, ...over };
}
export { flag };

export function EnrichedTextInput({ ref, ...props }: Record<string, any> & { ref?: Ref<EngineMock> }) {
  engine.props = props;
  if (props.defaultValue !== undefined && engine.mounts === 0) engine.html = props.defaultValue;
  engine.mounts++;
  useImperativeHandle(ref, () => engine.commands, []);
  return <View testID="engine-input" accessibilityLabel={props.accessibilityLabel} style={props.style} />;
}

export function EnrichedText({ children, ...props }: Record<string, any>) {
  engine.text = { ...props, children };
  return <Text testID={props.testID ?? "engine-text"} accessibilityLabel={props.accessibilityLabel}>{children}</Text>;
}
