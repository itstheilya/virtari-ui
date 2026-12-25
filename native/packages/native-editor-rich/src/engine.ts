/* The only file that imports the engine, so an app that never renders a rich editor never loads it. */
import { Platform, UIManager } from "react-native";

export { EnrichedText, EnrichedTextInput } from "react-native-enriched-html";
export type {
  ContextMenuItem, EnrichedTextHtmlStyle, EnrichedTextInputInstance, HtmlStyle, OnChangeStateEvent, OnLinkDetected, TextShortcut,
} from "react-native-enriched-html";

export const ENGINE_MISSING =
  "RichEditor and RichText need the native view of react-native-enriched-html, which Expo Go does not contain: make a development build (npx expo run:ios or npx expo run:android), or use Editor from @virtari-packages/native-editor, which needs no native code.";

/** Throws one clear sentence when the app was built without the engine, instead of a red box about a view config. */
export function assertEngine(view: "EnrichedTextInputView" | "EnrichedTextView"): void {
  if (Platform.OS === "web") return;
  if (UIManager.hasViewManagerConfig?.(view) === false) throw new Error(ENGINE_MISSING);
}
