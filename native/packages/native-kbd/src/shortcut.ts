import { Platform } from "react-native";

export type KeyboardPlatform = "mac" | "other";

/** iPhones and iPads take Apple keyboards. A browser is asked. */
export function keyboardPlatform(): KeyboardPlatform {
  if (Platform.OS === "web") return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent) ? "mac" : "other";
  return Platform.OS === "ios" || Platform.OS === "macos" ? "mac" : "other";
}

const aliases: Record<string, string> = { cmd: "meta", command: "meta", win: "meta", option: "alt", opt: "alt", control: "ctrl", esc: "escape", return: "enter", del: "delete" };
const mac: Record<string, [shown: string, spoken: string]> = {
  mod: ["⌘", "Command"], meta: ["⌘", "Command"], shift: ["⇧", "Shift"], alt: ["⌥", "Option"], ctrl: ["⌃", "Control"],
  escape: ["⎋", "Escape"], enter: ["⏎", "Return"], space: ["␣", "Space"], backspace: ["⌫", "Delete"], delete: ["⌦", "Forward delete"], tab: ["⇥", "Tab"],
};
const other: Record<string, [string, string]> = {
  mod: ["Ctrl", "Control"], meta: ["Win", "Windows"], shift: ["Shift", "Shift"], alt: ["Alt", "Alt"], ctrl: ["Ctrl", "Control"],
  escape: ["Esc", "Escape"], enter: ["Enter", "Enter"], space: ["Space", "Space"], backspace: ["Backspace", "Backspace"], delete: ["Del", "Delete"], tab: ["Tab", "Tab"],
};
const arrows: Record<string, [string, string]> = { up: ["↑", "Up arrow"], down: ["↓", "Down arrow"], left: ["←", "Left arrow"], right: ["→", "Right arrow"] };

/** Turns `mod+shift+k` into what the keycap shows and what a screen reader says. */
export function describeCombo(combo: string, platform: KeyboardPlatform): { shown: string; spoken: string } {
  const table = platform === "mac" ? mac : other;
  const keys = combo.toLowerCase().split("+").map((part) => part.trim()).filter(Boolean)
    .map((part) => table[aliases[part] ?? part] ?? arrows[part] ?? [part.toUpperCase(), part.toUpperCase()] as const);
  return { shown: keys.map(([shown]) => shown).join(platform === "mac" ? " " : " + "), spoken: keys.map(([, spoken]) => spoken).join(" + ") };
}
