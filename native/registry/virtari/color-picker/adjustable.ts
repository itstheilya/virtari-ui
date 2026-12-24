import { Platform, type AccessibilityActionEvent, type ViewProps } from "react-native";
import { clamp, round } from "./color-utils";

interface AdjustableOptions {
  label: string;
  value: number;
  text: string;
  min?: number;
  max: number;
  /** One swipe of a screen reader, or one arrow key. */
  step?: number;
  disabled?: boolean;
  rtl?: boolean;
  vertical?: boolean;
  onAdjust: (next: number) => void;
}

/** Name, value and increment and decrement for anything dragged, so nothing here needs a gesture. */
export function adjustableProps({ label, value, text, min = 0, max, step = 1, disabled = false, rtl = false, vertical = false, onAdjust }: AdjustableOptions): ViewProps {
  const move = (by: number) => { if (!disabled) onAdjust(clamp(round(value + by, 2), min, max)); };
  const keys: Record<string, number> = {
    ArrowUp: step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10,
    ...(vertical ? null : { ArrowRight: rtl ? -step : step, ArrowLeft: rtl ? step : -step }),
    Home: min - value, End: max - value,
  };
  const web = Platform.OS === "web" ? {
    tabIndex: disabled ? -1 as const : 0 as const,
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      const by = keys[event.key];
      if (by === undefined) return;
      event.preventDefault();
      move(by);
    },
  } : null;
  return {
    accessible: true,
    accessibilityRole: "adjustable",
    accessibilityLabel: label,
    accessibilityState: { disabled },
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": Math.round(value),
    "aria-valuetext": text,
    accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
    onAccessibilityAction: ({ nativeEvent }: AccessibilityActionEvent) => {
      // Five steps per swipe: a hundred swipes across a slider would be no access at all.
      if (nativeEvent.actionName === "increment") move(step * 5);
      if (nativeEvent.actionName === "decrement") move(-step * 5);
    },
    ...web,
  } as ViewProps;
}
