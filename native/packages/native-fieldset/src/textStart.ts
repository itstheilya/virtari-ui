import { I18nManager, Platform } from "react-native";
import { useDirection } from "@virtari-packages/native-core";

/** The side text starts on. React Native has no `start` for text, and swaps the sides when the whole app is right-to-left. */
export function useTextStart(): "left" | "right" {
  const direction = useDirection();
  return (direction === "ltr") !== (Platform.OS !== "web" && I18nManager.isRTL) ? "left" : "right";
}
